#!/usr/bin/env python3
"""
Transcription-only translation agent (STT → LLM captions) with optional TTS lanes.

No spoken translation - transcriptions only. Nothing is lost on interruptions.
One shared STT+VAD pipeline per speaking participant; each target language is a translation lane.
Publishes partial (live) and final (original + translated) to the data channel (destination-filtered when possible).
"""

from private_logging import install_private_logging, operational_event
install_private_logging()

import os
import json
import asyncio
import logging
import re
import sys
import time
from collections import deque
from dataclasses import dataclass, field
from typing import Any, Awaitable, Callable, Deque, Dict, List, Optional, Sequence, Set, Tuple

from agent_lifecycle import register_shutdown
from stt_audio_meter import MeteredSttInput
from cost_reporter import CostReporter
from caption_targeting import compute_caption_targets
from deepgram_caption_buffer import DeepgramCaptionBuffer
from tts_lane import (
    TtsLane,
    is_curated_lalia_voice_id,
    is_valid_elevenlabs_voice_id,
    normalize_tts_provider_choice,
    participant_may_set_tts,
    resolve_tts_provider,
    resolve_xai_voice_id,
)
from codeswitch_source_language import (
    infer_latin_language,
    infer_script_language,
    is_non_latin_language,
    lane_is_same_language,
    next_source_flip,
    resolve_detected_language,
    speech_data_detected_language,
    text_has_mixed_languages,
    text_has_mixed_scripts,
)
from residual_guard import is_residual_repeat
from xai_multilingual_stt import (
    build_xai_streaming_stt,
    xai_stt_multilingual_enabled,
    xai_stt_supports,
)
from demo_orchestrator import DemoRoomOrchestrator
from translation_helpers import (
    LANG_NAMES,
    TranslationCache,
    _parse_display_name_from_metadata,
    _translation_covers_thought,
    build_translation_messages,
    context_pairs_for_translation_call,
    ends_clause,
    ends_freeze_boundary,
    ends_sentence,
    join_nonempty,
    llm_completion_token_cap,
    maybe_freeze_lane as freeze_lane_helper,
    resolve_livekit_display_name,
    should_break_turn,
    should_handoff_turn,
    should_mark_interjection,
    split_tail,
    stable_common_prefix,
    stt_idle_timeout_ms,
    tts_remainder,
)

from livekit import rtc
from livekit.agents import JobContext, WorkerOptions, cli, AutoSubscribe
try:
    from livekit.agents import JobProcess
except ImportError:
    JobProcess = Any
from livekit.plugins import silero

try:
    from livekit.plugins import deepgram, openai
    PLUGINS_AVAILABLE = True
except ImportError:
    PLUGINS_AVAILABLE = False
    deepgram = None
    openai = None

try:
    from livekit.plugins import gladia
    GLADIA_AVAILABLE = True
except ImportError:
    GLADIA_AVAILABLE = False
    gladia = None

try:
    from livekit.plugins import xai as xai_plugin
    XAI_PLUGIN_AVAILABLE = True
except ImportError:
    XAI_PLUGIN_AVAILABLE = False
    xai_plugin = None

try:
    from livekit.plugins import noise_cancellation
    NOISE_CANCELLATION_AVAILABLE = True
except ImportError:
    NOISE_CANCELLATION_AVAILABLE = False
    noise_cancellation = None

VALID_STT_PROVIDERS = ("deepgram", "xai", "gladia", "openai")
STT_PROVIDER_CHOICES = frozenset({"auto", *VALID_STT_PROVIDERS})


def stt_provider_attempt_order(provider: str) -> tuple[str, ...]:
    """Fallback order. xAI handshake failures continue to Deepgram, then OpenAI."""
    return {
        "xai": ("xai", "deepgram", "openai"),
        "deepgram": ("deepgram", "openai"),
        "gladia": ("gladia", "deepgram", "openai"),
        "openai": ("openai", "deepgram"),
    }.get(provider, ("deepgram", "openai"))


def first_available_stt(
    provider: str,
    factories: Dict[str, Callable[[], Any]],
    excluded: Optional[Set[str]] = None,
) -> tuple[Any, str]:
    """Run the provider ladder. A factory that raises is skipped, not fatal."""
    skipped = excluded or set()
    for name in stt_provider_attempt_order(provider):
        if name in skipped:
            continue
        factory = factories.get(name)
        if factory is None:
            continue
        try:
            inst = factory()
        except Exception:
            logger.warning('stt_provider_failed_to_start')
            continue
        if inst is not None:
            return inst, name
    return None, "unknown"


def normalize_stt_provider_choice(value: Any) -> str | None:
    if value is None:
        return None
    cleaned = str(value).strip().lower()
    if cleaned in STT_PROVIDER_CHOICES:
        return cleaned
    return None


def _stt_provider() -> str:
    """Configured STT provider, validated.

    Unknown env values log loudly and land on Deepgram. `xai` is a real
    provider (livekit.plugins.xai.STT); a missing plugin or key is handled
    by the attempt ladder, not by pretending the name is invalid.
    """
    raw = os.getenv("STT_PROVIDER", "xai").strip().lower()
    # Unset, auto, and xai start on xAI. Unsupported languages and handshake
    # failures fall through to Deepgram inside the per-speaker ladder.
    if raw in {"", "auto", "xai"}:
        return "xai"
    if raw not in VALID_STT_PROVIDERS:
        logger.error('stt_provider_is_not_a_known_provider_falling_back_to_deepgram')
        return "deepgram"
    return raw


def _deepgram_endpointing_ms() -> int:
    """Silence (ms) before Deepgram emits END_OF_SPEECH."""
    raw = os.getenv("DEEPGRAM_ENDPOINTING_MS", "800").strip()
    try:
        ms = int(raw)
    except ValueError:
        ms = 800
    return max(25, min(ms, 5000))


def _gladia_endpointing_sec() -> float:
    raw = os.getenv("GLADIA_ENDPOINTING_SEC", "").strip()
    if raw:
        try:
            return max(0.05, min(float(raw), 5.0))
        except ValueError:
            pass
    return max(0.05, min(_deepgram_endpointing_ms() / 1000.0, 5.0))


def _gladia_max_no_endpoint_sec() -> Optional[float]:
    """Force a Gladia final after N seconds of continuous speech (no silence).

    Long monologues otherwise produce no finals — and with native translation,
    no translations — until the speaker pauses.
    """
    raw = os.getenv("GLADIA_MAX_NO_ENDPOINT_SEC", "").strip()
    if not raw:
        return None
    try:
        return max(1.0, min(float(raw), 60.0))
    except ValueError:
        return None


def _gladia_translation_grace_sec() -> float:
    """Max wait for the remaining target languages' translations before committing."""
    raw = os.getenv("GLADIA_TRANSLATION_GRACE_SEC", "1.0").strip()
    try:
        return max(0.1, min(float(raw), 3.0))
    except ValueError:
        return 1.0


def _stt_stream_supports_flush(provider: str) -> bool:
    """Gladia STT treats flush() as stop_recording — never call it on live Gladia streams."""
    return provider != "gladia"


def _deepgram_stt_idle_ms() -> int:
    """
    Finalize the live bubble after this long with no *changed* transcript from Deepgram.
    A thought stays open across breaths; this is "done speaking," not a clause pause.
    Does not depend on room silence — background noise won't block finalize.
    """
    raw = os.getenv("DEEPGRAM_STT_IDLE_MS", "3600").strip()
    try:
        ms = int(raw)
    except ValueError:
        ms = 3600
    if ms <= 2000:
        ms = 3600
    return max(400, min(ms, 8000))


def _deepgram_tts_pause_flush_ms() -> int:
    """Short pause window (ms) before flushing unspoken translated text to TTS.

    Decouples spoken TTS phrase delivery (~750ms after speech pauses) from visual
    caption bubble finalization (2880-3600ms), so single-clause utterances speak
    promptly while the visual bubble stays open across natural breaths.
    """
    raw = os.getenv("DEEPGRAM_TTS_PAUSE_FLUSH_MS", "750").strip()
    try:
        ms = int(raw)
    except ValueError:
        ms = 750
    return max(250, min(ms, 5000))


def _turn_max_sec() -> float:
    """Close a bubble at a sentence boundary after this much continuous turn time."""
    raw = os.getenv("TURN_MAX_SEC", "45").strip()
    try:
        return max(10.0, min(float(raw), 600.0))
    except ValueError:
        return 45.0


def _turn_max_words() -> int:
    """Close a bubble at a sentence boundary once it grows past this many words."""
    raw = os.getenv("TURN_MAX_WORDS", "110").strip()
    try:
        return max(20, min(int(raw), 1000))
    except ValueError:
        return 110


def _llm_model() -> str:
    """Primary OpenAI translation model — supports TRANSLATION_LLM_MODEL or LLM_MODEL."""
    for env_key in ("TRANSLATION_LLM_MODEL", "LLM_MODEL"):
        val = os.getenv(env_key, "").strip()
        if val:
            return val
    return "gpt-4.1-mini"


def _xai_llm_model() -> str:
    """Primary xAI translation model — defaults to grok-4.20-0309-non-reasoning."""
    for env_key in ("XAI_LLM_MODEL", "TRANSLATION_XAI_MODEL"):
        val = os.getenv(env_key, "").strip()
        if val:
            return val
    raw = os.getenv("LLM_MODEL", "").strip()
    if raw.lower().startswith("grok"):
        return raw
    return "grok-4.20-0309-non-reasoning"


def _llm_fallback_model() -> str:
    """Secondary fallback translation model when primary times out or errors."""
    return os.getenv("TRANSLATION_LLM_FALLBACK_MODEL", "gpt-4o-mini").strip() or "gpt-4o-mini"


def _llm_temperature() -> float:
    raw = os.getenv("LLM_TEMPERATURE", "0.0").strip()
    try:
        return max(0.0, min(float(raw), 2.0))
    except ValueError:
        return 0.0


def _llm_timeout_sec() -> float:
    """Per-attempt budget for one translation call (connect + full stream)."""
    raw = os.getenv("LLM_TIMEOUT_SEC", "6.0").strip()
    try:
        return max(1.0, min(float(raw), 30.0))
    except ValueError:
        return 6.0


def _interim_translation_enabled() -> bool:
    """Live local-agreement translation of interim transcripts (cross-language lanes)."""
    return os.getenv("INTERIM_TRANSLATION_ENABLED", "true").strip().lower() in (
        "1",
        "true",
        "yes",
    )


def _interim_translation_min_interval_ms() -> int:
    raw = os.getenv("INTERIM_TRANSLATION_MIN_INTERVAL_MS", "600").strip()
    try:
        ms = int(raw)
    except ValueError:
        ms = 600
    return max(150, min(ms, 5000))


def _translation_context_pairs() -> int:
    """Rolling (source → target) pairs carried across turns for consistency."""
    raw = os.getenv("TRANSLATION_CONTEXT_PAIRS", "3").strip()
    try:
        return max(0, min(int(raw), 10))
    except ValueError:
        return 3


def _translation_cache_size() -> int:
    raw = os.getenv("TRANSLATION_CACHE_SIZE", "512").strip()
    try:
        return max(0, min(int(raw), 10000))
    except ValueError:
        return 512


def _csv_env(name: str) -> List[str]:
    raw = os.getenv(name, "").strip()
    if not raw:
        return []
    return [t.strip() for t in raw.split(",") if t.strip()]


DEFAULT_VERBATIM_KEYTERMS = [
    # Brands, exchanges, assay standards & software acronyms kept verbatim across translations
    "Lalia", "LexIt", "Notetaker", "LiveKit", "xAI", "Grok",
    "LME", "LBMA", "COMEX", "JORC", "NI 43-101",
    "ICP-OES", "ICP-MS", "XRF", "PGM", "PGMs",
    "WebRTC", "SFU", "STUN", "TURN", "VAD", "BVC",
    "API", "SDK", "AWS", "S3", "EC2", "PostgreSQL",
    "Kubernetes", "OAuth", "JWT", "Webhook", "WebSocket", "CI/CD",
]

DEFAULT_DOMAIN_TERMS = [
    # Mining, tin/cassiterite concentrates, metallurgy & precious-metals refining
    "tin", "cassiterite", "stannite", "coltan", "tantalite", "columbite",
    "wolframite", "scheelite", "chalcopyrite", "alluvial", "placer",
    "concentrate", "tailings", "gangue", "beneficiation", "froth flotation",
    "doré", "doré bar", "bullion", "troy ounce", "fineness", "millesimal", "karat",
    "fire assay", "cupellation", "inquartation", "parting", "aqua regia",
    "Miller process", "Wohlwill process", "electrorefining", "electrowinning",
    "smelting", "calcining", "roasting", "slag", "matte", "speiss", "anode slime",
    "cyanidation", "leaching", "Merrill-Crowe", "solvent extraction",
    "platinum", "palladium", "rhodium", "iridium", "ruthenium", "osmium",
    "tolling", "refining charges", "outturn", "settlement",
    # Technical software engineering
    "worker", "pipeline", "deployment", "latency", "throughput",
    "idempotent", "microservice", "failover",
]

MAX_XAI_KEYTERMS = 100
MAX_DEEPGRAM_KEYTERMS = 45

DEFAULT_DEEPGRAM_KEYTERMS = [
    "Lalia",
]


def _merge_terms(
    sources: Sequence[Sequence[str]],
    *,
    max_terms: Optional[int] = None,
    min_len: int = 1,
    max_len: int = 64,
    ignore_generic: bool = False,
) -> List[str]:
    merged: List[str] = []
    seen: Set[str] = set()
    generic = {"guest", "unknown", "host"}
    for seq in sources:
        for term in seq:
            clean = str(term or "").strip()
            if not clean or len(clean) < min_len or len(clean) > max_len:
                continue
            low = clean.lower()
            if (ignore_generic and low in generic) or low in seen:
                continue
            seen.add(low)
            merged.append(clean)
            if max_terms is not None and len(merged) >= max_terms:
                return merged
    return merged


def _translation_keyterms() -> List[str]:
    """Verbatim brands, exchanges, assay standards & software acronyms for LLM prompts."""
    include_defaults = os.getenv("TRANSLATION_DEFAULT_KEYTERMS", "true").strip().lower() not in (
        "0", "false", "no", "off",
    )
    sources = [_csv_env("TRANSLATION_KEYTERMS")]
    if include_defaults:
        sources.append(DEFAULT_VERBATIM_KEYTERMS)
    return _merge_terms(sources, ignore_generic=True)


def _translation_domain_terms() -> List[str]:
    """Technical mining, refining & software vocabulary translated via domain context."""
    include_defaults = os.getenv("TRANSLATION_DEFAULT_DOMAIN_TERMS", "true").strip().lower() not in (
        "0", "false", "no", "off",
    )
    sources = [_csv_env("TRANSLATION_DOMAIN_TERMS")]
    if include_defaults:
        sources.append(DEFAULT_DOMAIN_TERMS)
    return _merge_terms(sources, ignore_generic=True)


def _xai_stt_keyterms(extra_terms: Optional[Sequence[str]] = None) -> List[str]:
    """Acoustic keyterm boost list for xAI streaming STT (room/custom terms prioritized)."""
    return _merge_terms(
        [
            extra_terms or (),
            _csv_env("XAI_STT_KEYTERMS"),
            _translation_keyterms(),
            _translation_domain_terms(),
        ],
        max_terms=MAX_XAI_KEYTERMS,
        min_len=2,
        ignore_generic=True,
    )


def _deepgram_keyterms(extra_terms: Optional[Sequence[str]] = None) -> List[str]:
    """Nova-3 keyterm prompting (capped to stay under Deepgram's 500-token limit).

    Combines explicit DEEPGRAM_KEYTERMS (or DEFAULT_DEEPGRAM_KEYTERMS), optional
    DEEPGRAM_EXTRA_KEYTERMS, room caption_config.keyterms, and participant display names.
    """
    configured = _csv_env("DEEPGRAM_KEYTERMS")
    base_terms = configured or list(DEFAULT_DEEPGRAM_KEYTERMS)
    env_extra = _csv_env("DEEPGRAM_EXTRA_KEYTERMS")
    return _merge_terms(
        [base_terms, env_extra, extra_terms or ()],
        max_terms=MAX_DEEPGRAM_KEYTERMS,
        min_len=2,
        ignore_generic=True,
    )


def _speech_times(speech_data: Any) -> Tuple[float, float]:
    start = getattr(speech_data, "start_time", None) or 0.0
    end = getattr(speech_data, "end_time", None) or 0.0
    try:
        return float(start), float(end)
    except (TypeError, ValueError):
        return 0.0, 0.0


def _gladia_translation_enabled() -> bool:
    return os.getenv("GLADIA_TRANSLATION_ENABLED", "true").strip().lower() in (
        "1",
        "true",
        "yes",
    )


def _tts_enabled() -> bool:
    return os.getenv("TTS_ENABLED", "false").strip().lower() in (
        "1",
        "true",
        "yes",
    )


def _tts_max_lanes() -> int:
    raw = os.getenv("TTS_MAX_LANES", "4").strip()
    try:
        return max(1, min(int(raw), 16))
    except ValueError:
        return 4


def _tts_stale_sec() -> float:
    raw = os.getenv("TTS_STALE_SEC", "8.0").strip()
    try:
        return max(1.0, min(float(raw), 20.0))
    except ValueError:
        return 8.0


def _gladia_cross_lang_targets(speaker_lang: str, targets: Set[str]) -> List[str]:
    """Distinct listener languages that differ from the speaker (Gladia translation targets)."""
    sl = (speaker_lang or "en").split("-")[0].lower()
    out: Set[str] = set()
    for t in targets:
        if t.split("-")[0].lower() != sl:
            out.add(t.split("-")[0].lower())
    return sorted(out)


def _speech_data_language_code(speech_data: Any) -> str:
    lang = getattr(speech_data, "language", None)
    if lang is None:
        return ""
    if hasattr(lang, "language"):
        return str(lang.language).split("-")[0].lower()
    return str(lang).split("-")[0].lower()


def _gladia_source_text(speech_data: Any, fallback: str) -> str:
    source_texts = getattr(speech_data, "source_texts", None) or []
    for src in source_texts:
        if src and str(src).strip():
            return str(src).strip()
    return fallback.strip()


def _is_gladia_translation_final(speech_data: Any) -> bool:
    source_texts = getattr(speech_data, "source_texts", None) or []
    return any(src and str(src).strip() for src in source_texts)


logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    force=True
)
logger = logging.getLogger(__name__)
logger.info('module_loaded')
logger.info("📝 TRANSCRIPTION CODESWITCH AGENT MODULE LOADED (detected source language)")
logger.info('module_loaded')

VALID_CAPTION_MODES = ("off", "transcription_only", "transcription_translation")

# Process-wide Silero VAD cache (see _load_shared_vad).
_VAD_MODEL_CACHE: Dict[tuple, Any] = {}


def is_likely_agent_identity(identity: str) -> bool:
    """Aligned with frontend RoomControls — cloud agents may not use agent-* prefix."""
    if not identity:
        return False
    s = identity.lower()
    return (
        s.startswith("agent-")
        or "translation" in s
        or "-agent" in s
        or "agent_" in s
    )


class SpeakerRunContext:
    """Mutable target-language set for one speaker pipeline (listener-only changes update this)."""

    def __init__(self, speaker_id: str):
        self.speaker_id = speaker_id
        self._lock = asyncio.Lock()
        self._targets: Set[str] = set()

    async def set_targets(self, targets: Set[str]) -> None:
        async with self._lock:
            self._targets = targets.copy()

    async def get_targets(self) -> Set[str]:
        async with self._lock:
            return self._targets.copy()


@dataclass
class SpeakerCaptionSession:
    """Hooks so another speaker's pipeline can commit this speaker's in-progress bubble."""

    speaker_id: str
    finalize_now: Callable[[], Awaitable[None]]
    has_open_turn: Callable[[], bool]
    is_vad_active: Callable[[], bool] = lambda: False
    idle_seconds: Callable[[], float] = lambda: 0.0
    mark_interjected: Callable[[], None] = lambda: None


@dataclass
class TargetLaneState:
    target_lang: str
    is_same_language: bool
    llm_instance: Optional[Any]
    target_lang_name: str
    llm_provider: str = "openai"
    fallback_llm_instance: Optional[Any] = None
    llm_model: str = ""
    fallback_llm_provider: str = "openai"
    fallback_llm_model: str = ""
    # Same-language lanes mirror STT segments here (multi-slot). Foreign lanes
    # derive their text from frozen_tgt/tail_translation via display_translation().
    turn_translated_parts: List[str] = field(default_factory=list)
    pending_translate_tasks: List[asyncio.Task] = field(default_factory=list)
    # --- whole-utterance translation state (foreign lanes) ---
    frozen_src: str = ""  # sentence-complete source prefix already translated
    frozen_tgt: str = ""  # its committed translation
    tail_translation: str = ""  # streaming translation of the unfrozen tail
    current_task: Optional[asyncio.Task] = None  # in-flight FINAL tail translation
    # --- interim local agreement (live translation while speaking) ---
    interim_task: Optional[asyncio.Task] = None
    interim_candidate: str = ""  # last candidate translation of the interim tail
    interim_stable: str = ""  # word-prefix two consecutive candidates agree on
    last_interim_at: float = 0.0
    last_interim_src: str = ""
    # --- rolling cross-turn context for pronoun/terminology consistency ---
    context_pairs: Deque[Tuple[str, str]] = field(default_factory=lambda: deque(maxlen=3))
    # Translated text already handed to the TTS lane this turn (frozen + pause-flushed chunks).
    tts_enqueued_text: str = ""

    @property
    def spoken_target(self) -> str:
        return self.tts_enqueued_text

    @spoken_target.setter
    def spoken_target(self, value: str) -> None:
        self.tts_enqueued_text = value or ""

    def display_translation(self) -> str:
        """Current best translation for this lane: frozen prefix + live tail.

        While a FINAL re-translation is streaming, its text starts shorter than the
        interim local-agreement text already on screen — show whichever covers more
        so captions never visibly shrink.
        """
        tail = (
            self.tail_translation
            if len(self.tail_translation) >= len(self.interim_stable)
            else self.interim_stable
        )
        return join_nonempty(self.frozen_tgt, tail)

    def reset_turn(self) -> None:
        self.frozen_src = ""
        self.frozen_tgt = ""
        self.tail_translation = ""
        self.interim_candidate = ""
        self.interim_stable = ""
        self.last_interim_src = ""
        self.tts_enqueued_text = ""

    def cancel_inflight(self) -> None:
        for t in (self.current_task, self.interim_task):
            if t and not t.done():
                t.cancel()


class TranscriptionOnlyAgent:
    def __init__(self):
        # One language per user: STT when they speak + translation target for what they read.
        self.participant_languages: Dict[str, str] = {}
        self.translation_enabled: Dict[str, bool] = {}
        self.voice_enabled: Dict[str, bool] = {}
        # Display labels for caption packets (identity stays guest-{uuid}).
        self.participant_display_names: Dict[str, str] = {}
        # One asyncio task per speaker: shared STT/VAD, fan-out to per-target translation lanes.
        self.speaker_pipelines: Dict[str, asyncio.Task] = {}
        self.tts_lanes: Dict[str, TtsLane] = {}
        self._speaker_ctx: Dict[str, SpeakerRunContext] = {}
        self.host_vad_sensitivity = "normal"
        self._update_debounce_task: asyncio.Task | None = None
        self._update_debounce_sec = 0.4  # Coalesce rapid language switches
        self._agent_ready_ping_task: asyncio.Task | None = None
        # Caption config set by host via data channel
        self.caption_mode: str = "transcription_translation"
        self.caption_languages: List[str] = []
        self.caption_keyterms: List[str] = []
        # Cost reporter — initialized in entrypoint once room name is known
        self.cost_reporter: Optional[CostReporter] = None
        self._caption_sessions: Dict[str, SpeakerCaptionSession] = {}
        self._caption_sessions_lock = asyncio.Lock()
        self._reconcile_lock = asyncio.Lock()
        self._bg_tasks: Set[asyncio.Task] = set()
        self._cost_tasks: Set[asyncio.Task] = set()
        self._shutting_down = False
        self._shutdown_complete = False
        self._stt_skip_providers: Dict[str, Set[str]] = {}
        self._translation_cache = TranslationCache(max_size=_translation_cache_size())
        self.demo_orchestrator: Optional[DemoRoomOrchestrator] = None
        self._demo_room: bool = False
        self._demo_speak_lang: str = "en"
        self._demo_read_lang: str = "en"
        self.room_tts_voice: str | None = None
        # In-room admin overrides. None keeps the env / auto resolution.
        self.room_tts_provider: str | None = None
        self.room_xai_voice: str | None = None
        self.room_stt_provider: str | None = None
        self.active_stt_provider: str | None = None
        self.participant_tts_voices: Dict[str, str] = {}
        self.participant_is_admin: Dict[str, bool] = {}

    def _spawn_bg(self, coro: Awaitable[Any], *, during_shutdown: bool = False) -> asyncio.Task:
        task = asyncio.create_task(coro)
        self._bg_tasks.add(task)
        task.add_done_callback(self._bg_tasks.discard)
        if during_shutdown:
            # Only cost reports may outlive room-event handling and pipeline teardown.
            self._cost_tasks.add(task)
            task.add_done_callback(self._cost_tasks.discard)
        if self._shutdown_complete or (self._shutting_down and not during_shutdown):
            task.cancel()
        return task

    def _remember_display_name(self, identity: str, name: str) -> None:
        label = str(name or "").strip()
        if not identity or not label or label == identity:
            return
        if re.match(r"^guest-[0-9a-f-]{36}$", label, re.I):
            return
        self.participant_display_names[identity] = label[:128]

    def _display_name_for(self, room: Any, speaker_id: str) -> str:
        cached = self.participant_display_names.get(speaker_id)
        if cached:
            return cached
        participant = None
        for p in getattr(room, "remote_participants", {}).values():
            if getattr(p, "identity", None) == speaker_id:
                participant = p
                break
        label = resolve_livekit_display_name(participant, speaker_id)
        self._remember_display_name(speaker_id, label)
        return label

    def _collect_room_keyterms(self, room: Any = None) -> List[str]:
        terms: List[str] = list(self.caption_keyterms)
        for name in self.participant_display_names.values():
            if name:
                terms.append(name)
        if room is not None:
            for p in getattr(room, "remote_participants", {}).values():
                ident = getattr(p, "identity", "") or ""
                if is_likely_agent_identity(ident):
                    continue
                label = resolve_livekit_display_name(p, ident)
                if label:
                    terms.append(label)
        return terms

    def _apply_caption_config(self, cc: Any, source: str) -> bool:
        """Validate + apply caption_config; returns True when something changed."""
        if not isinstance(cc, dict):
            return False
        new_mode = cc.get("mode", self.caption_mode)
        if new_mode not in VALID_CAPTION_MODES:
            logger.warning('caption_config_from_invalid_mode_ignored')
            new_mode = self.caption_mode
        raw_langs = cc.get("languages", self.caption_languages)
        new_langs = (
            [str(l) for l in raw_langs if isinstance(l, str) and l.strip()]
            if isinstance(raw_langs, list)
            else self.caption_languages
        )
        raw_keyterms = cc.get("keyterms", self.caption_keyterms)
        new_keyterms = (
            [str(k).strip() for k in raw_keyterms if isinstance(k, str) and str(k).strip()]
            if isinstance(raw_keyterms, list)
            else self.caption_keyterms
        )
        if (
            new_mode == self.caption_mode
            and new_langs == self.caption_languages
            and new_keyterms == self.caption_keyterms
        ):
            return False
        self.caption_mode = new_mode
        self.caption_languages = new_langs
        self.caption_keyterms = new_keyterms
        logger.info('caption_config_applied_from_mode_languages_keyterms', extra={"count": len(self.caption_keyterms)})
        return True

    async def _register_caption_session(self, session: SpeakerCaptionSession) -> None:
        async with self._caption_sessions_lock:
            self._caption_sessions[session.speaker_id] = session

    async def _unregister_caption_session(self, speaker_id: str) -> None:
        async with self._caption_sessions_lock:
            self._caption_sessions.pop(speaker_id, None)

    async def _finalize_other_speakers(
        self,
        active_speaker_id: str,
        *,
        is_final: bool = True,
        word_count: int = 1,
        interjector_vad_active: bool = True,
    ) -> None:
        """Conversational A -> B -> A handoff: commit paused speakers' open bubbles when another speaker talks."""
        async with self._caption_sessions_lock:
            others = [
                s for sid, s in self._caption_sessions.items() if sid != active_speaker_id
            ]
        for session in others:
            try:
                if should_handoff_turn(
                    other_has_open_turn=session.has_open_turn(),
                    other_vad_active=session.is_vad_active(),
                    other_idle_sec=session.idle_seconds(),
                    interjector_is_final=is_final,
                    interjector_word_count=word_count,
                    interjector_vad_active=interjector_vad_active,
                ):
                    logger.info('committing_paused_open_caption_from_interjected_words_is_final')
                    await session.finalize_now()
                elif should_mark_interjection(
                    other_has_open_turn=session.has_open_turn(),
                    interjector_is_final=is_final,
                    interjector_word_count=word_count,
                    interjector_vad_active=interjector_vad_active,
                ):
                    session.mark_interjected()
            except Exception as e:
                logger.warning('failed_to_finalize', extra={"error_type": type(e).__name__})

    def _normalize_language_code(self, lang: str) -> str:
        if not lang:
            return "en"
        return lang.split("-")[0].lower()

    def _listener_identities_for_target_lang(self, target_lang: str) -> List[str]:
        """Participants who want to read captions in this language (translation on)."""
        norm_t = self._normalize_language_code(target_lang)
        out: List[str] = []
        for pid, lang in self.participant_languages.items():
            if not self.translation_enabled.get(pid, False):
                continue
            if self._normalize_language_code(lang) == norm_t:
                out.append(pid)
        return out

    def _voice_targets(self) -> Set[str]:
        """Target languages with at least one voice-enabled listener."""
        if self.caption_mode == "off":
            return set()
        return {
            lang
            for pid, lang in self.participant_languages.items()
            if lang
            and self.translation_enabled.get(pid, False)
            and self.voice_enabled.get(pid, False)
        }

    def _configured_stt_provider(self) -> str:
        override = (self.room_stt_provider or "").strip().lower()
        if override and override != "auto" and override in VALID_STT_PROVIDERS:
            return override
        return _stt_provider()

    async def _restart_speaker_pipelines(self, ctx: JobContext) -> None:
        """Drop live STT tasks so the next update rebuilds them on the new provider."""
        self._stt_skip_providers.clear()
        for sid in list(self.speaker_pipelines.keys()):
            await self._cancel_speaker_pipeline(sid)
        await self.update_assistants(ctx)

    async def _broadcast_provider_status(self, room: Any) -> None:
        active_tts = resolve_tts_provider("en", preferred_provider=self.room_tts_provider)
        for lane in self.tts_lanes.values():
            active_tts = lane.provider
            break
        payload = {
            "type": "provider_status",
            "sttProvider": self.room_stt_provider or "auto",
            "activeSttProvider": self.active_stt_provider or self._configured_stt_provider(),
            "ttsProvider": self.room_tts_provider or "auto",
            "activeProvider": active_tts,
            "activeTtsProvider": active_tts,
            "voiceId": self.room_xai_voice if active_tts == "xai" else self.room_tts_voice,
        }
        logger.info('provider_status_stt_active_tts_active')
        local = getattr(room, "local_participant", None)
        if local is None:
            return
        try:
            encoded = json.dumps(payload).encode("utf-8")
            await local.publish_data(encoded, topic="tts_config", reliable=True)
        except Exception as exc:
            logger.warning('provider_status_broadcast_failed', extra={"error_type": type(exc).__name__})

    async def _apply_room_stt_provider(self, ctx: JobContext, choice: str, participant_id: str) -> None:
        """Switch STT for the room and rebuild speaker pipelines immediately."""
        self.room_stt_provider = None if choice == "auto" else choice
        logger.info('stt_provider_set_by_requested_configured')
        await self._restart_speaker_pipelines(ctx)
        await self._broadcast_provider_status(ctx.room)

    async def _apply_room_tts_provider(
        self,
        room: Any,
        choice: str,
        voice_id: str | None,
        participant_id: str,
    ) -> None:
        """Switch every live lane in place and remember the choice for new lanes."""
        self.room_tts_provider = choice
        if choice == "xai" and voice_id:
            self.room_xai_voice = resolve_xai_voice_id(voice_id)
        elif choice == "elevenlabs" and voice_id and is_valid_elevenlabs_voice_id(voice_id):
            self.room_tts_voice = voice_id

        resolved = resolve_tts_provider("en", preferred_provider=choice)
        for lane in self.tts_lanes.values():
            resolved = lane.set_provider(choice, voice_id=voice_id or self.room_xai_voice)
        active_voice = self.room_xai_voice if resolved == "xai" else self.room_tts_voice
        logger.info('tts_provider_set_by_requested_active_voice_lanes')
        await self._broadcast_provider_status(room)

    async def _emit_tts_cost(
        self,
        chars: int,
        provider: str,
        language: str,
        participant: str,
    ) -> None:
        if not self.cost_reporter or chars <= 0:
            return
        await self.cost_reporter.emit_tts(
            chars=chars,
            provider=provider,
            language=language,
            participant=participant,
        )

    def _resolve_voice_choice_for_lang(self, lang: str) -> str | None:
        """Resolve active voice choice for a target language lane (admin wins, else latest listener)."""
        norm_lang = self._normalize_language_code(lang)
        matching = [
            pid
            for pid, plang in self.participant_languages.items()
            if pid in self.participant_tts_voices
            and self.translation_enabled.get(pid, False)
            and self.voice_enabled.get(pid, False)
            and self._normalize_language_code(plang) == norm_lang
        ]
        for pid in reversed(matching):
            if self.participant_is_admin.get(pid, False):
                return self.participant_tts_voices[pid]
        if matching:
            return self.participant_tts_voices[matching[-1]]
        return self.room_xai_voice or self.room_tts_voice

    def _sync_tts_lane_voices(self) -> None:
        """Apply current listener/admin voice selections across active TTS lanes."""
        for lang, lane in self.tts_lanes.items():
            choice = self._resolve_voice_choice_for_lang(lang)
            if choice and hasattr(lane, "apply_voice_choice"):
                lane.apply_voice_choice(choice)

    async def _reconcile_tts_lanes(self, ctx: JobContext) -> None:
        if not _tts_enabled():
            if self.tts_lanes:
                logger.info("🔇 TTS_ENABLED=false — tearing down all TTS lanes")
            for lang in list(self.tts_lanes.keys()):
                lane = self.tts_lanes.pop(lang, None)
                if lane is not None:
                    await lane.aclose()
            return

        desired = sorted(self._voice_targets())
        max_lanes = _tts_max_lanes()
        if len(desired) > max_lanes:
            logger.warning('tts_lane_limit_reached_requested_using')
            desired = desired[:max_lanes]
        desired_set = set(desired)

        for lang in list(self.tts_lanes.keys()):
            if lang in desired_set:
                continue
            lane = self.tts_lanes.pop(lang, None)
            if lane is not None:
                await lane.aclose()
                logger.info('tts_lane_removed')

        for lang in desired:
            if lang in self.tts_lanes:
                continue
            lane = TtsLane(
                room=ctx.room,
                language=lang,
                stale_after_sec=_tts_stale_sec(),
                provider=resolve_tts_provider(lang, preferred_provider=self.room_tts_provider),
                emit_cost_hook=self._emit_tts_cost,
                voice_id=self.room_tts_voice,
            )
            voice_choice = self._resolve_voice_choice_for_lang(lang)
            if voice_choice:
                lane.apply_voice_choice(voice_choice)
            elif self.room_xai_voice:
                lane.xai_voice_id = resolve_xai_voice_id(self.room_xai_voice)
            try:
                await lane.start()
            except Exception as e:
                logger.warning('tts_lane_start_failed_for', extra={"error_type": type(e).__name__})
                await lane.aclose()
                continue
            self.tts_lanes[lang] = lane
            logger.info('tts_lane_ready_track_tts_provider')

    async def _shutdown_all_assistants(self, ctx: JobContext) -> None:
        """Cancel every pipeline task on agent shutdown (SIGTERM / room end)."""
        keys = list(self.speaker_pipelines.keys())
        tasks: list[asyncio.Task] = []
        for k in keys:
            self._speaker_ctx.pop(k, None)
            tok = self.speaker_pipelines.pop(k, None)
            if isinstance(tok, asyncio.Task):
                tok.cancel()
                tasks.append(tok)
            elif hasattr(tok, "aclose"):
                await tok.aclose()
        if tasks:
            await asyncio.gather(*tasks, return_exceptions=True)
        tts_lanes = list(self.tts_lanes.items())
        self.tts_lanes.clear()
        for _, lane in tts_lanes:
            await lane.aclose()
        logger.info('shutdown_cancelled_speaker_pipeline_task_s', extra={"count": len(tasks)})

    async def _cancel_speaker_pipeline(self, speaker_id: str) -> None:
        """Stop the shared STT task for this speaker (language change, translation off, or leave)."""
        self._speaker_ctx.pop(speaker_id, None)
        tok = self.speaker_pipelines.pop(speaker_id, None)
        if isinstance(tok, asyncio.Task):
            tok.cancel()
            await asyncio.gather(tok, return_exceptions=True)
        elif hasattr(tok, "aclose"):
            await tok.aclose()

    def _load_shared_vad(self):
        """One Silero VAD model per process, shared across speaker pipelines.

        Loading a model per pipeline ballooned memory ("process memory usage is
        high" → worker restart mid-meeting). Streams created from a shared model
        are independent; this is the documented prewarm pattern.
        """
        params = self._vad_params()
        key = tuple(sorted(params.items()))
        model = _VAD_MODEL_CACHE.get(key)
        if model is None:
            model = silero.VAD.load(**params)
            _VAD_MODEL_CACHE[key] = model
        return model

    def _vad_params(self) -> dict:
        # activation_threshold: higher = fewer false positives from background noise.
        # min_speech_duration: ignore very short noise bursts.
        preset = (os.getenv("VAD_PRESET") or self.host_vad_sensitivity or "normal").strip().lower()
        presets = {
            "quiet": {
                "activation_threshold": 0.52,
                "min_speech_duration": 0.18,
                "min_silence_duration": 1.0,
            },
            "normal": {
                "activation_threshold": 0.58,
                "min_speech_duration": 0.22,
                "min_silence_duration": 1.1,
            },
            "noisy": {
                "activation_threshold": 0.68,
                "min_speech_duration": 0.28,
                "min_silence_duration": 1.2,
            },
            "ultra_noisy": {
                "activation_threshold": 0.78,
                "min_speech_duration": 0.35,
                "min_silence_duration": 1.3,
            },
        }
        params = dict(presets.get(preset, presets["normal"]))
        if os.getenv("VAD_ACTIVATION_THRESHOLD"):
            params["activation_threshold"] = float(os.getenv("VAD_ACTIVATION_THRESHOLD"))
        if os.getenv("VAD_MIN_SILENCE_SEC"):
            params["min_silence_duration"] = float(os.getenv("VAD_MIN_SILENCE_SEC"))
        if os.getenv("VAD_MIN_SPEECH_SEC"):
            params["min_speech_duration"] = float(os.getenv("VAD_MIN_SPEECH_SEC"))
        params["prefix_padding_duration"] = 0.8
        return params

    def _audio_stream_noise_cancellation(self):
        """BVC on inbound mic audio — suppresses background voices and room noise (LiveKit Cloud)."""
        if not NOISE_CANCELLATION_AVAILABLE or not noise_cancellation:
            return None
        if os.getenv("NOISE_CANCELLATION", "bvc").strip().lower() in ("0", "false", "off", "none"):
            return None
        try:
            return noise_cancellation.BVC()
        except Exception as e:
            logger.warning('bvc_noise_cancellation_unavailable', extra={"error_type": type(e).__name__})
            return None

    async def entrypoint(self, ctx: JobContext):
        await ctx.connect(auto_subscribe=AutoSubscribe.AUDIO_ONLY)
        logger.info('room_codeswitch_captions_agent_tts')

        org_id: Optional[str] = None

        async def _init_from_metadata(raw_meta_str: str) -> Optional[str]:
            nonlocal org_id
            if not raw_meta_str:
                return None
            meta = json.loads(raw_meta_str)
            if not isinstance(meta, dict):
                return None
            org_id = meta.get("org_id") or org_id
            self._apply_caption_config(meta.get("caption_config"), "room metadata (startup)")
            if meta.get("demo") and meta.get("demoSessionId") and self.demo_orchestrator is None:
                read_lang = meta.get("readLang") or "en"
                speak_lang = meta.get("speakLang") or "en"
                agent_names = meta.get("agentNames") or []
                self._demo_room = True
                self._demo_speak_lang = str(speak_lang).split("-")[0].lower()
                self._demo_read_lang = str(read_lang).split("-")[0].lower()

                async def publish_demo_caption(msg_dict: dict, reliable: bool) -> None:
                    await ctx.room.local_participant.publish_data(
                        json.dumps(msg_dict).encode("utf-8"),
                        topic="transcription",
                        reliable=reliable,
                    )

                async def publish_demo_phase(phase: str, active_speaker: Optional[str]) -> None:
                    await ctx.room.local_participant.publish_data(
                        json.dumps(
                            {
                                "type": "demo_phase",
                                "phase": phase,
                                "activeSpeaker": active_speaker,
                            }
                        ).encode("utf-8"),
                        topic="demo",
                        reliable=True,
                    )

                self.demo_orchestrator = DemoRoomOrchestrator(
                    demo_session_id=str(meta["demoSessionId"]),
                    read_lang=str(read_lang),
                    publish_caption=publish_demo_caption,
                    get_tts_lane=lambda lang: self.tts_lanes.get(
                        str(lang).split("-")[0].lower()
                    ),
                    on_phase=publish_demo_phase,
                    agent_names=set(str(n) for n in agent_names),
                    backend_url=str(meta.get("backendBaseUrl") or "").strip() or None,
                )
                logger.info('demo_room_orchestrator_active_session_readlang')
                self._spawn_bg(self.demo_orchestrator.schedule_opening())

                agent_langs = meta.get("agentLangs") or {}
                for name, lang in agent_langs.items():
                    virtual_id = f"demo:{name}"
                    norm_lang = str(lang).split("-")[0].lower()
                    self.participant_languages[virtual_id] = norm_lang
                    self.translation_enabled[virtual_id] = True
                    self.voice_enabled[virtual_id] = False
                # TTS for demo agent lines is spoken in the visitor's read/caption language.
                reader_id = "demo:reader"
                self.participant_languages[reader_id] = self._demo_read_lang
                self.translation_enabled[reader_id] = True
                self.voice_enabled[reader_id] = True
                await self.update_assistants(ctx)
                if agent_langs:
                    logger.info('demo_virtual_listeners_registered')
                logger.info('demo_tts_reader_lane_language_speaklang')
            return org_id

        # Read caption_config and org_id from room or job metadata (persisted by host/demo, supports late-joining agent)
        try:
            job_obj = getattr(ctx, "job", None)
            job_room = getattr(job_obj, "room", None) if job_obj else None
            raw_meta = (
                getattr(ctx.room, "metadata", None)
                or getattr(job_obj, "metadata", None)
                or getattr(job_room, "metadata", None)
                or ""
            )
            if not raw_meta and ctx.room.name.startswith("demo-"):
                for _ in range(8):
                    await asyncio.sleep(0.15)
                    raw_meta = (
                        getattr(ctx.room, "metadata", None)
                        or getattr(job_obj, "metadata", None)
                        or getattr(job_room, "metadata", None)
                        or ""
                    )
                    if raw_meta:
                        break
            if raw_meta:
                await _init_from_metadata(raw_meta)
        except Exception as e:
            logger.warning('room_metadata_parse_failed', extra={"error_type": type(e).__name__})

        self.cost_reporter = CostReporter(meeting_id=ctx.room.name, org_id=org_id)

        # Broadcast to existing participants so they re-send their language preferences.
        # This handles agent restarts / redeployments mid-call where participants are
        # already in the room and will never fire a fresh language_update otherwise.
        async def _broadcast_agent_ready():
            await asyncio.sleep(1.5)  # let the room settle before announcing
            try:
                await ctx.room.local_participant.publish_data(
                    json.dumps({"type": "agent_ready"}).encode("utf-8"),
                    topic="agent",
                    reliable=True,
                )
                logger.info("📢 Broadcast agent_ready — waiting for participant language sync")
            except Exception as e:
                logger.warning('agent_ready_broadcast_failed', extra={"error_type": type(e).__name__})

        self._spawn_bg(_broadcast_agent_ready())

        def _schedule_update():
            """Debounce update_assistants for language switches to avoid rapid teardown/create."""
            if self._shutting_down:
                return
            if self._update_debounce_task and not self._update_debounce_task.done():
                self._update_debounce_task.cancel()
            async def _run_later():
                try:
                    await asyncio.sleep(self._update_debounce_sec)
                except asyncio.CancelledError:
                    return
                await self.update_assistants(ctx)
            self._update_debounce_task = asyncio.create_task(_run_later())

        async def handle_data(data: rtc.DataPacket):
            try:
                msg = json.loads(data.data.decode("utf-8"))
                # Trust only LiveKit-bound identity (JWT). Never accept client JSON identity fields —
                # they would allow spoofing another participant's language settings.
                if not data.participant or not getattr(data.participant, "identity", None):
                    logger.warning(
                        "language message ignored: missing authenticated participant on data packet"
                    )
                    return
                participant_id = data.participant.identity
                msg_type = msg.get("type")
                admin_ok = participant_may_set_tts(
                    getattr(data.participant, "metadata", None),
                    data.participant,
                )
                stt_choice = normalize_stt_provider_choice(
                    msg.get("sttProvider") if msg.get("sttProvider") is not None else msg.get("stt_provider")
                )
                tts_choice = normalize_tts_provider_choice(
                    msg.get("ttsProvider") if msg.get("ttsProvider") is not None else msg.get("tts_provider")
                )
                provider_message = msg_type in {"tts_config", "stt_config", "provider_config"}
                if stt_choice is not None or tts_choice is not None or provider_message:
                    if not admin_ok and (stt_choice or tts_choice):
                        logger.warning('ignoring_provider_change_from_non_admin_participant')
                    elif admin_ok:
                        if stt_choice:
                            await self._apply_room_stt_provider(ctx, stt_choice, participant_id)
                        if tts_choice:
                            voice_raw = (
                                msg.get("voiceId")
                                or msg.get("voice_id")
                                or msg.get("xaiVoiceId")
                                or ""
                            )
                            await self._apply_room_tts_provider(
                                ctx.room,
                                tts_choice,
                                str(voice_raw).strip() or None,
                                participant_id,
                            )
                    if provider_message:
                        return

                # Display-only cache (never used for auth). Prefer LiveKit name/metadata.
                self._remember_display_name(
                    participant_id,
                    resolve_livekit_display_name(data.participant, participant_id),
                )
                self._remember_display_name(
                    participant_id,
                    msg.get("participantName") or msg.get("participant_name") or "",
                )

                if msg_type == "language_update":
                    lang = (
                        msg.get("language")
                        or msg.get("spoken_language")
                        or msg.get("spokenLanguage")
                        or "en"
                    )
                    enabled = msg.get("enabled", False)
                    voice_enabled = msg.get(
                        "voiceEnabled",
                        msg.get("voice_enabled", self.voice_enabled.get(participant_id, False)),
                    )
                elif msg_type == "language_preference":
                    lang = (
                        msg.get("target_language")
                        or msg.get("language")
                        or msg.get("spoken_language")
                        or msg.get("spokenLanguage")
                        or "en"
                    )
                    enabled = msg.get("translation_enabled", msg.get("enabled", False))
                    voice_enabled = msg.get(
                        "voiceEnabled",
                        msg.get("voice_enabled", self.voice_enabled.get(participant_id, False)),
                    )

                elif msg_type == "caption_config":
                    # Room-global control — only honored via room metadata, which the
                    # backend writes after authenticating the host (POST /v2/rooms/:name/
                    # caption-config → room_metadata_changed below). Honoring the raw data
                    # channel here would let ANY participant kill captions for the room.
                    logger.info('caption_config_data_packet_from_ignored_applied_via_authenticated_room_metadata_instead')
                    return
                else:
                    logger.debug('data_received_ignored_type_from')
                    return

                self.participant_is_admin[participant_id] = bool(admin_ok)

                # Listener / room TTS voice selection. Curated white-labeled aliases
                # apply to the listener's target language lane (and room if admin/demo);
                # raw uncurated ElevenLabs IDs remain restricted to room admins.
                tts_voice = (msg.get("ttsVoiceId") or msg.get("tts_voice_id") or "").strip()
                voice_choice_changed = False
                if tts_voice and is_curated_lalia_voice_id(tts_voice):
                    cleaned_alias = tts_voice.lower()
                    voice_choice_changed = self.participant_tts_voices.get(participant_id) != cleaned_alias
                    self.participant_tts_voices.pop(participant_id, None)
                    self.participant_tts_voices[participant_id] = cleaned_alias
                    if self._demo_room:
                        self.participant_tts_voices.pop("demo:reader", None)
                        self.participant_tts_voices["demo:reader"] = cleaned_alias
                    if admin_ok or self._demo_room:
                        self.room_xai_voice = resolve_xai_voice_id(cleaned_alias)
                elif tts_voice and not admin_ok:
                    logger.warning('ignoring_room_tts_voice_change_from_non_admin_participant')
                elif tts_voice and is_valid_elevenlabs_voice_id(tts_voice) and tts_voice != self.room_tts_voice:
                    self.room_tts_voice = tts_voice
                    self.room_xai_voice = resolve_xai_voice_id(tts_voice)
                    for lane in self.tts_lanes.values():
                        lane.set_voice_id(tts_voice)
                        if hasattr(lane, "apply_voice_choice"):
                            lane.apply_voice_choice(tts_voice)
                    voice_choice_changed = True
                    logger.info('tts_voice_updated_to')
                elif tts_voice and not is_valid_elevenlabs_voice_id(tts_voice):
                    logger.warning('ignoring_invalid_ttsvoiceid_from')

                # Detect language change BEFORE updating stored value.
                # The STT language is baked into each pipeline at creation time.
                # The same key (e.g. "alice:en") can mean "caption-only English STT"
                # OR "translate Spanish→English" — different STT, same dict key.
                # update_assistants won't remove it because the key stays in `expected`,
                # so we must explicitly tear down the speaker's old pipelines here.
                old_lang = self.participant_languages.get(participant_id)
                new_enabled = bool(enabled)
                new_voice = new_enabled and bool(voice_enabled)
                old_enabled = self.translation_enabled.get(participant_id)
                old_voice = self.voice_enabled.get(participant_id)
                lang_changed = old_lang is not None and old_lang != lang

                demo_reader_changed = False
                if self._demo_room:
                    read_lang_raw = (
                        msg.get("readLanguage")
                        or msg.get("read_language")
                        or lang
                    )
                    read_lang = str(read_lang_raw).split("-")[0].lower()
                    reader_id = "demo:reader"
                    old_reader_lang = self.participant_languages.get(reader_id)
                    old_reader_voice = self.voice_enabled.get(reader_id)
                    if old_reader_lang != read_lang or old_reader_voice != new_voice:
                        demo_reader_changed = True
                        self._demo_read_lang = read_lang
                        self.participant_languages[reader_id] = read_lang
                        self.translation_enabled[reader_id] = True
                        self.voice_enabled[reader_id] = new_voice
                        if self.demo_orchestrator is not None:
                            self.demo_orchestrator.read_lang = read_lang
                            self.demo_orchestrator.voice_enabled = new_voice
                        logger.info('demo_reader_updated_readlang_voiceenabled')

                if (
                    old_lang == lang
                    and old_enabled == new_enabled
                    and old_voice == new_voice
                    and not lang_changed
                    and not demo_reader_changed
                ):
                    if voice_choice_changed:
                        self._sync_tts_lane_voices()
                    return

                self.participant_languages[participant_id] = lang
                self.translation_enabled[participant_id] = new_enabled
                self.voice_enabled[participant_id] = new_voice
                self._sync_tts_lane_voices()

                logger.info('language_update_was_enabled_voiceenabled')

                if lang_changed:
                    await self._cancel_speaker_pipeline(participant_id)
                    logger.info('tore_down_speaker_pipeline_for_stt_language_changed')

                if new_enabled:
                    # Debounce: rapid switches (es→en→es) coalesce into one update
                    _schedule_update()
                else:
                    await self._cancel_speaker_pipeline(participant_id)
                    await self.update_assistants(ctx)
            except Exception as e:
                logger.error('data_error', extra={"error_type": type(e).__name__})

        def on_data(data: rtc.DataPacket):
            self._spawn_bg(handle_data(data))

        def on_room_metadata_changed(old_metadata: str, new_metadata: str):
            if self._shutting_down:
                return
            # Authenticated caption_config path: host POSTs to the backend, the backend
            # updates room metadata, LiveKit fans the change out to the agent here.
            try:
                meta = json.loads(new_metadata) if new_metadata else {}
            except Exception as e:
                logger.warning('room_metadata_changed_parse_failed', extra={"error_type": type(e).__name__})
                return
            if meta.get("demo") and meta.get("demoSessionId") and self.demo_orchestrator is None:
                self._spawn_bg(_init_from_metadata(new_metadata))
            if self._apply_caption_config(meta.get("caption_config"), "room metadata"):
                _schedule_update()

        async def on_connected(participant: rtc.RemoteParticipant):
            ident = participant.identity or ""
            self._remember_display_name(
                ident, resolve_livekit_display_name(participant, ident)
            )
            if not is_likely_agent_identity(ident):
                if self._demo_room:
                    self.participant_languages[ident] = self._demo_speak_lang
                    self.translation_enabled[ident] = True
                    self.voice_enabled[ident] = True
                    logger.info('demo_bootstrap_stt_for_awaiting_mic_track')
                t = self._agent_ready_ping_task
                if t is not None and not t.done():
                    t.cancel()

                async def _ping_agent_ready():
                    try:
                        await asyncio.sleep(1.2)
                        await ctx.room.local_participant.publish_data(
                            json.dumps({"type": "agent_ready"}).encode("utf-8"),
                            topic="agent",
                            reliable=True,
                        )
                        logger.info(
                            "📢 agent_ready re-broadcast after human participant_connected "
                            "(rejoin / missed first broadcast)"
                        )
                    except asyncio.CancelledError:
                        return
                    except Exception as e:
                        logger.warning('agent_ready_re_broadcast_failed', extra={"error_type": type(e).__name__})

                self._agent_ready_ping_task = asyncio.create_task(_ping_agent_ready())
            _schedule_update()

        async def on_track_published(pub: rtc.RemoteTrackPublication, participant: rtc.RemoteParticipant):
            if pub.kind == rtc.TrackKind.KIND_AUDIO:
                _schedule_update()

        async def on_disconnected(participant: rtc.RemoteParticipant):
            pid = participant.identity
            await self._cancel_speaker_pipeline(pid)
            self.participant_languages.pop(pid, None)
            self.translation_enabled.pop(pid, None)
            self.voice_enabled.pop(pid, None)
            self.participant_tts_voices.pop(pid, None)
            self.participant_is_admin.pop(pid, None)
            self._sync_tts_lane_voices()
            await self.update_assistants(ctx)

        ctx.room.on("data_received", on_data)
        ctx.room.on("room_metadata_changed", on_room_metadata_changed)
        ctx.room.on("participant_connected", lambda p: self._spawn_bg(on_connected(p)))
        ctx.room.on("track_published", lambda pub, p: self._spawn_bg(on_track_published(pub, p)))
        ctx.room.on("participant_disconnected", lambda p: self._spawn_bg(on_disconnected(p)))

        register_shutdown(ctx, self)

    async def update_assistants(self, ctx: JobContext):
        # Serialized: the body awaits while mutating speaker_pipelines, and it is
        # reachable concurrently from the debounce task, disconnects, metadata
        # changes, and the translation-off fast path.
        async with self._reconcile_lock:
            if self._shutting_down:
                return
            await self._update_assistants_locked(ctx)

    async def _update_assistants_locked(self, ctx: JobContext):
        # caption_mode='off' → kill all pipelines and do nothing
        if self.caption_mode == "off":
            for sid in list(self.speaker_pipelines.keys()):
                await self._cancel_speaker_pipeline(sid)
            await self._reconcile_tts_lanes(ctx)
            logger.info("⏸️ caption_mode='off' — all speaker pipelines stopped")
            return

        speakers = [
            p.identity for p in ctx.room.remote_participants.values()
            if any(pub.kind == rtc.TrackKind.KIND_AUDIO for pub in p.track_publications.values())
            and not is_likely_agent_identity(p.identity)
        ]
        targets = compute_caption_targets(
            self.participant_languages,
            self.translation_enabled,
            caption_languages=self.caption_languages,
        )

        logger.info('update_assistants_speakers_targets_participant_langs_enabled_voice')

        expected = set()

        # Never default speaker language to "en" — late joiners would get English STT for Spanish speech.
        # Skip until we have an explicit language_update from that participant.
        def _speaker_lang(speaker_id: str):
            return self.participant_languages.get(speaker_id)

        # Codeswitch A/B: one lane per listener target so detected spoken language
        # can route translation even when profile language differs from speech.
        for speaker in speakers:
            speaker_lang = _speaker_lang(speaker)
            if speaker_lang is None:
                logger.info('no_language_yet_for_speaker_skip_stt_until_they_send_preferences')
                continue
            for target in targets:
                expected.add(f"{speaker}:{target}")

        # Map expected "speaker:target" pairs → one shared STT pipeline per speaker, N translation lanes.
        expected_speakers: Set[str] = set()
        targets_by_speaker: Dict[str, Set[str]] = {}
        for key in expected:
            if ":" not in key:
                continue
            sp, tgt = key.split(":", 1)
            expected_speakers.add(sp)
            targets_by_speaker.setdefault(sp, set()).add(tgt)

        # Drop pipelines for speakers no longer in the expected graph
        for sid in list(self.speaker_pipelines.keys()):
            if sid not in expected_speakers:
                await self._cancel_speaker_pipeline(sid)

        # Recycle dead speaker tasks (late joiner race, runtime error)
        for sid in list(self.speaker_pipelines.keys()):
            if sid not in expected_speakers:
                continue
            t = self.speaker_pipelines.get(sid)
            if isinstance(t, asyncio.Task) and t.done():
                try:
                    exc = t.exception()
                except asyncio.InvalidStateError:
                    exc = None
                if exc is not None and not isinstance(exc, asyncio.CancelledError):
                    logger.warning('recycling_dead_speaker_pipeline')
                else:
                    logger.info('recycling_finished_speaker_pipeline_recreate')
                self._speaker_ctx.pop(sid, None)
                self.speaker_pipelines.pop(sid, None)

        for speaker in speakers:
            speaker_lang = _speaker_lang(speaker)
            if speaker_lang is None:
                continue
            ts = targets_by_speaker.get(speaker)
            if not ts:
                continue
            task = self.speaker_pipelines.get(speaker)
            if task is None or (isinstance(task, asyncio.Task) and task.done()):
                if isinstance(task, asyncio.Task) and task.done():
                    self._speaker_ctx.pop(speaker, None)
                    self.speaker_pipelines.pop(speaker, None)
                rc = SpeakerRunContext(speaker)
                self._speaker_ctx[speaker] = rc
                await rc.set_targets(ts)
                pipeline_task = asyncio.create_task(self._run_speaker_pipeline(ctx, rc))

                def _log_pipeline_crash(t: asyncio.Task, sp: str = speaker) -> None:
                    # Setup-phase exceptions (before the pipeline's own try block) would
                    # otherwise die silently — e.g. a provider constructor raising.
                    if t.cancelled():
                        return
                    exc = t.exception()
                    if exc is not None:
                        logger.error('speaker_pipeline_crashed')

                pipeline_task.add_done_callback(_log_pipeline_crash)
                self.speaker_pipelines[speaker] = pipeline_task
                logger.info('speaker_pipeline_shared_stt_targets')
            else:
                await self._speaker_ctx[speaker].set_targets(ts)
                logger.debug('updated_translation_targets_for')

        await self._reconcile_tts_lanes(ctx)

    def _create_stt_instance(
        self,
        speaker_id: str,
        speaker_lang: str,
        *,
        skip_providers: Optional[Set[str]] = None,
        gladia_translation_targets: Optional[List[str]] = None,
        room: Any = None,
    ):
        """Single shared STT for one speaker (one instance per speaker pipeline).

        Returns (stt_instance, provider_name) tuple; provider_name used for cost reporting.
        """
        L = f"[{speaker_id}]"
        if not speaker_lang:
            logger.error('create_stt_instance_missing_speaker_lang')
            return None, "unknown"
        stt_lang = speaker_lang.split("-")[0] if speaker_lang else "en"
        stt_provider = self._configured_stt_provider()
        normalized_lang = self._normalize_language_code(stt_lang)
        stt_instance: Optional[Any] = None
        stt_provider_name = "unknown"
        excluded = skip_providers or set()

        def _try_deepgram():
            nonlocal stt_provider_name
            if "deepgram" in excluded:
                return None
            if not (PLUGINS_AVAILABLE and deepgram and os.getenv("DEEPGRAM_API_KEY", "").strip()):
                return None
            endpointing_ms = _deepgram_endpointing_ms()
            stt_kwargs = dict(
                model="nova-3",
                language="multi",
                interim_results=True,
                punctuate=True,
                smart_format=True,
                endpointing_ms=endpointing_ms,
            )
            keyterms = _deepgram_keyterms(self._collect_room_keyterms(room))
            if keyterms:
                stt_kwargs["keyterm"] = keyterms
            try:
                inst = deepgram.STT(**stt_kwargs)
            except TypeError:
                # Older plugin compatibility: keyterms plural was supported before
                # the SDK standardized on Deepgram's nova-3 `keyterm` argument.
                if "keyterm" in stt_kwargs:
                    stt_kwargs["keyterms"] = stt_kwargs.pop("keyterm")
                    try:
                        inst = deepgram.STT(**stt_kwargs)
                    except TypeError:
                        stt_kwargs.pop("keyterms", None)
                        inst = deepgram.STT(**stt_kwargs)
                else:
                    inst = deepgram.STT(**stt_kwargs)
            logger.info('stt_deepgram_nova_lang_multi_auto_detect_endpointing_ms_keyterms_shared', extra={"count": len(keyterms)})
            stt_provider_name = "deepgram"
            return inst

        def _try_gladia():
            nonlocal stt_provider_name
            if "gladia" in excluded:
                return None
            if not (GLADIA_AVAILABLE and gladia and os.getenv("GLADIA_API_KEY", "").strip()):
                return None
            endpointing_sec = _gladia_endpointing_sec()
            trans_targets = gladia_translation_targets or []
            use_gladia_trans = _gladia_translation_enabled() and bool(trans_targets)
            gladia_kwargs = dict(
                model="solaria-1",
                interim_results=True,
                code_switching=True,
                sample_rate=16000,
                endpointing=endpointing_sec,
                translation_enabled=use_gladia_trans,
                translation_target_languages=trans_targets if use_gladia_trans else [],
            )
            max_no_endpoint = _gladia_max_no_endpoint_sec()
            if max_no_endpoint is not None:
                gladia_kwargs["maximum_duration_without_endpointing"] = max_no_endpoint
            inst = gladia.STT(**gladia_kwargs)
            if use_gladia_trans:
                logger.info('stt_gladia_solaria_code_switching_true_endpointing_s_max_no_endpoint_native_translation')
            else:
                logger.info('stt_gladia_solaria_code_switching_true_endpointing_s_shared_stt_only')
            stt_provider_name = "gladia"
            return inst

        def _try_openai():
            nonlocal stt_provider_name
            if "openai" in excluded:
                return None
            if not (PLUGINS_AVAILABLE and openai and os.getenv("OPENAI_API_KEY", "").strip()):
                return None
            # language must never be None: plugin >=1.5 does LanguageCode(language)
            # which crashes on None (AttributeError on .strip).
            inst = openai.STT(model="gpt-4o-transcribe", language=normalized_lang or "en")
            logger.info('stt_openai_gpt_o_transcribe_lang_shared_no_interim')
            stt_provider_name = "openai"
            return inst

        def _try_xai():
            nonlocal stt_provider_name
            if "xai" in excluded:
                return None
            if not (XAI_PLUGIN_AVAILABLE and xai_plugin):
                return None
            if not os.getenv("XAI_API_KEY", "").strip():
                logger.error('xai_stt_skipped_xai_api_key_is_not_set_on_the_agent')
                return None
            if not xai_stt_supports(speaker_lang):
                logger.info('xai_stt_does_not_cover_source_language_falling_back_to_deepgram')
                return None
            multilingual = xai_stt_multilingual_enabled()
            try:
                endpointing = int(os.getenv("XAI_STT_ENDPOINTING_MS", "800") or "800")
            except ValueError:
                endpointing = 800
            keyterms = _xai_stt_keyterms(self._collect_room_keyterms(room))
            inst = build_xai_streaming_stt(
                endpointing=endpointing,
                multilingual=multilingual,
                language=None if multilingual else (normalized_lang or "en"),
                keyterm=keyterms,
            )
            logger.info('stt_xai_streaming_multilingual_language_sample_rate_shared', extra={"keyterms": len(keyterms)})
            stt_provider_name = "xai"
            return inst

        stt_instance, stt_provider_name = first_available_stt(
            stt_provider,
            {
                "xai": _try_xai,
                "deepgram": _try_deepgram,
                "gladia": _try_gladia,
                "openai": _try_openai,
            },
            excluded,
        )

        if stt_instance is None:
            logger.error('no_stt_provider_available_stt_provider')
        return stt_instance, stt_provider_name

    def _create_openai_llm_instance(self, model: str, label: str) -> Optional[Any]:
        if not (PLUGINS_AVAILABLE and openai and os.getenv("OPENAI_API_KEY", "").strip()):
            return None
        llm_kwargs = dict(
            model=model,
            temperature=_llm_temperature(),
            timeout=_llm_timeout_sec(),
            max_retries=1,
        )
        try:
            inst = openai.LLM(**llm_kwargs)
        except TypeError:
            inst = openai.LLM(model=model, temperature=_llm_temperature())
        logger.info('llm_openai_temp_timeout_s')
        return inst

    def _create_xai_llm_instance(self, model: str, label: str) -> Optional[Any]:
        xai_key = os.getenv("XAI_API_KEY", "").strip()
        if not (PLUGINS_AVAILABLE and openai and xai_key):
            return None
        if hasattr(openai.LLM, "with_x_ai"):
            inst = openai.LLM.with_x_ai(
                model=model,
                api_key=xai_key,
                temperature=_llm_temperature(),
            )
        else:
            inst = openai.LLM(
                model=model,
                api_key=xai_key,
                base_url="https://api.x.ai/v1",
                temperature=_llm_temperature(),
                max_retries=1,
            )
        logger.info('llm_xai_initialized')
        return inst

    def _create_llm_for_target(self, speaker_id: str, target_lang: str, model_override: Optional[str] = None):
        """Returns (llm_instance, provider_name) tuple; provider_name used for cost reporting."""
        L = f"[{speaker_id}→{target_lang}]"
        llm_provider = os.getenv("LLM_PROVIDER", "xai").strip().lower()
        llm_provider_name = "xai"
        xai_model = (model_override or _xai_llm_model()).strip() or _xai_llm_model()
        openai_primary = (model_override or _llm_model()).strip() or _llm_model()
        fallback_model = _llm_fallback_model()

        def _try_primary_xai_llm():
            nonlocal llm_provider_name
            inst = self._create_xai_llm_instance(xai_model, L)
            if inst is not None:
                llm_provider_name = "xai"
            return inst

        def _try_primary_openai_llm():
            nonlocal llm_provider_name
            inst = self._create_openai_llm_instance(openai_primary, L)
            if inst is not None:
                llm_provider_name = "openai"
            return inst

        def _try_fallback_openai_llm():
            nonlocal llm_provider_name
            if fallback_model == openai_primary:
                return None
            inst = self._create_openai_llm_instance(fallback_model, f"{L}(fallback)")
            if inst is not None:
                llm_provider_name = "openai"
            return inst

        if llm_provider in ("", "auto", "xai", "grok"):
            llm_order = [_try_primary_xai_llm, _try_primary_openai_llm, _try_fallback_openai_llm]
        else:
            llm_order = [_try_primary_openai_llm, _try_fallback_openai_llm, _try_primary_xai_llm]

        llm_instance = None
        for attempt in llm_order:
            try:
                llm_instance = attempt()
            except Exception as e:  # noqa: BLE001
                logger.warning('llm_init_attempt_failed', extra={"error_type": type(e).__name__})
                llm_instance = None
            if llm_instance is not None:
                break
        if llm_instance is None:
            logger.error('no_llm_available_llm_provider')
        return llm_instance, llm_provider_name

    async def _prewarm_llm(self, llm_instance: Any, speaker_id: str, target_lang: str) -> None:
        """Open the LLM's HTTPS connection before the first real utterance.

        The first request on a cold client pays DNS + TLS + connection setup; on a
        slow path that pushes the first translation past its timeout and the opening
        utterance degrades to untranslated text (seen as a stuck 'Translating…').
        A tiny throwaway request here makes the first real call hit a warm pool.
        """
        from livekit.agents.llm import ChatContext

        L = f"[{speaker_id}→{target_lang}]"
        try:
            chat_ctx = ChatContext()
            chat_ctx.add_message(role="user", content="ping")
            t0 = time.perf_counter()
            stream = llm_instance.chat(chat_ctx=chat_ctx)
            try:
                async for _chunk in stream:
                    break  # first token proves the connection is up
            finally:
                await stream.aclose()
            logger.info('llm_prewarmed_in_ms')
        except Exception as e:  # noqa: BLE001
            # Best-effort: a failed prewarm just means the first call is cold.
            logger.debug('llm_prewarm_failed')
    async def _run_speaker_pipeline(self, job_ctx: JobContext, run_ctx: SpeakerRunContext) -> None:
        """One STT + VAD per speaker; fan out FINAL segments to per-target LLM lanes."""
        from livekit.agents.llm import ChatContext
        from livekit.agents.stt import SpeechEventType

        speaker_id = run_ctx.speaker_id
        L = f"[{speaker_id}]"
        configured_speaker_lang = self.participant_languages.get(speaker_id) or "en"
        effective_source_lang: List[str] = [configured_speaker_lang]
        source_flip_pending: List[str] = [""]
        source_flip_count: List[int] = [0]
        turn_is_multilingual: List[bool] = [False]
        turn_seen_langs: Set[str] = set()
        lanes: Dict[str, TargetLaneState] = {}
        use_gladia_native_translation: List[bool] = [False]
        stt_instance: Optional[Any] = None
        stt_provider_name = "unknown"

        async def compute_gladia_translation_targets() -> List[str]:
            targets = await run_ctx.get_targets()
            sl = self.participant_languages.get(speaker_id)
            return _gladia_cross_lang_targets(sl or "en", targets)

        gladia_applied_targets: List[Optional[List[str]]] = [None]

        async def sync_gladia_translation_options() -> None:
            if stt_provider_name != "gladia" or not _gladia_translation_enabled():
                use_gladia_native_translation[0] = False
                return
            if stt_instance is None or not hasattr(stt_instance, "update_options"):
                return
            trans_targets = await compute_gladia_translation_targets()
            # update_options triggers a Gladia websocket reconnect — only call it when
            # the target set actually changed, never on routine lane reconciles.
            if gladia_applied_targets[0] == trans_targets:
                return
            use_native = bool(trans_targets)
            try:
                stt_instance.update_options(
                    translation_enabled=use_native,
                    translation_target_languages=trans_targets,
                )
                gladia_applied_targets[0] = trans_targets
                use_gladia_native_translation[0] = use_native
                logger.info('gladia_native_translation_targets')
            except Exception as e:
                logger.warning('gladia_update_options_failed', extra={"error_type": type(e).__name__})

        def packet_source_lang_for_lane(tgt_lang: str, lane: TargetLaneState, text_sample: str = "") -> str:
            """Source language tag for data packets on `lane`.

            In a mixed-language turn (e.g. English + Russian in one bubble), both
            'en' and 'ru' lanes are active foreign lanes (`lane.is_same_language == False`).
            Ensure `sourceLanguage != tgt_lang` on translated packets so the frontend's
            `sourceLanguage !== targetLang` guard treats `text` as a valid translation.
            """
            eff = effective_source_lang[0]
            if lane.is_same_language or eff != tgt_lang:
                return eff
            room_langs = list(self.participant_languages.values())
            for cand in (
                infer_script_language(text_sample, configured_speaker_lang, room_langs),
                infer_latin_language(text_sample, room_langs),
                *(lang for lang in turn_seen_langs if lang != tgt_lang),
                configured_speaker_lang,
            ):
                if cand and cand != tgt_lang:
                    return cand
            return "multi"

        async def reconcile_lanes() -> None:
            targets = await run_ctx.get_targets()
            eff = effective_source_lang[0]
            multilingual = turn_is_multilingual[0]
            for tgt in list(lanes.keys()):
                if tgt not in targets:
                    st = lanes.pop(tgt)
                    st.cancel_inflight()
                    for t in st.pending_translate_tasks:
                        t.cancel()
                    if st.pending_translate_tasks:
                        await asyncio.gather(*st.pending_translate_tasks, return_exceptions=True)
            for tgt in targets:
                if tgt in lanes:
                    lane = lanes[tgt]
                    new_same = lane_is_same_language(
                        eff, tgt, turn_is_multilingual=multilingual
                    )
                    if lane.is_same_language == new_same:
                        continue
                    lane.cancel_inflight()
                    lane.is_same_language = new_same
                    if new_same:
                        lane.llm_instance = None
                        lane.llm_provider = "openai"
                        lane.llm_model = ""
                    elif use_gladia_native_translation[0]:
                        lane.llm_provider = "gladia"
                        lane.llm_instance = None
                        lane.llm_model = ""
                    else:
                        llm, llm_pname = self._create_llm_for_target(speaker_id, tgt)
                        if llm is None:
                            logger.error('no_llm_skipping_translation_lane')
                            lanes.pop(tgt, None)
                            continue
                        lane.llm_instance = llm
                        lane.llm_provider = llm_pname
                        lane.llm_model = _xai_llm_model() if llm_pname == "xai" else _llm_model()
                        self._spawn_bg(self._prewarm_llm(llm, speaker_id, tgt))
                    logger.info('lane_mode_updated_effective_multilingual_same_language')
                    continue
                is_same = lane_is_same_language(
                    eff, tgt, turn_is_multilingual=multilingual
                )
                llm = None
                llm_pname = "openai"
                llm_model_name = ""
                if not is_same:
                    if use_gladia_native_translation[0]:
                        llm_pname = "gladia"
                    else:
                        llm, llm_pname = self._create_llm_for_target(speaker_id, tgt)
                        if llm is None:
                            logger.error('no_llm_skipping_translation_lane')
                            continue
                        llm_model_name = _xai_llm_model() if llm_pname == "xai" else _llm_model()
                        # Warm the connection now so the FIRST utterance translates
                        # within budget instead of paying cold-start inside the call.
                        self._spawn_bg(self._prewarm_llm(llm, speaker_id, tgt))
                lanes[tgt] = TargetLaneState(
                    target_lang=tgt,
                    is_same_language=is_same,
                    llm_instance=llm,
                    target_lang_name=LANG_NAMES.get(tgt, tgt),
                    llm_provider=llm_pname,
                    llm_model=llm_model_name,
                    context_pairs=deque(maxlen=_translation_context_pairs()),
                )
            await sync_gladia_translation_options()

        async def publish_lane(
            msg_dict: dict,
            tgt_lang: str,
            is_same_language_lane: bool,
            reliable: bool = False,
        ) -> None:
            # Broadcast every transcription to all participants. This supports the
            # room-wide captions log (every client keeps a full transcript) and lets each
            # frontend render the dominant line in its own selected language while still
            # seeing translations underneath. is_same_language_lane is kept for future
            # targeted-delivery options but is unused on the broadcast path.
            if "participant_name" not in msg_dict:
                msg_dict = {
                    **msg_dict,
                    "participant_name": self._display_name_for(job_ctx.room, speaker_id),
                }
            payload = json.dumps(msg_dict).encode("utf-8")
            await job_ctx.room.local_participant.publish_data(
                payload,
                topic="transcription",
                reliable=reliable,
            )

        # Guard: if captions are disabled, don't start the pipeline
        if self.caption_mode == "off":
            logger.info('caption_mode_off_pipeline_skipped')
            return

        speaker_lang = self.participant_languages.get(speaker_id)
        if not speaker_lang:
            logger.error('no_speaker_language_abort_pipeline')
            return

        initial_gladia_targets = await compute_gladia_translation_targets()
        skip = self._stt_skip_providers.get(speaker_id) or set()
        stt_instance, stt_provider_name = self._create_stt_instance(
            speaker_id,
            speaker_lang,
            skip_providers=skip,
            gladia_translation_targets=initial_gladia_targets,
            room=job_ctx.room,
        )
        gladia_applied_targets[0] = initial_gladia_targets
        use_gladia_native_translation[0] = (
            stt_provider_name == "gladia"
            and _gladia_translation_enabled()
            and bool(initial_gladia_targets)
        )
        if stt_instance is None:
            # Every provider (including fallbacks) is exhausted — reset so the next
            # attempt retries the full ladder rather than staying dead forever.
            self._stt_skip_providers.pop(speaker_id, None)
            return
        self.active_stt_provider = stt_provider_name
        self._spawn_bg(self._broadcast_provider_status(job_ctx.room))
        logger.info('caption_pipeline_stt_provider_gladia_native_translation_skip_providers_configured_stt_provider')
        vad_instance = self._load_shared_vad()

        # Non-streaming STT (e.g. OpenAI gpt-4o-transcribe on plugins >=1.5) must be
        # wrapped: .stream() on it raises and would kill the pipeline.
        try:
            if not getattr(stt_instance.capabilities, "streaming", True):
                from livekit.agents import stt as lk_stt

                stt_instance = lk_stt.StreamAdapter(stt=stt_instance, vad=vad_instance)
                logger.info('stt_wrapped_in_streamadapter_non_streaming_provider')
        except Exception as e:
            logger.warning('streamadapter_wrap_check_failed', extra={"error_type": type(e).__name__})

        participant = None
        for _attempt in range(30):
            for p in job_ctx.room.remote_participants.values():
                if p.identity == speaker_id:
                    participant = p
                    break
            if participant:
                break
            await asyncio.sleep(0.1)
        if not participant:
            logger.warning('participant_not_found_after_wait')
            return

        audio_stream_kwargs = dict(
            participant=participant,
            track_source=rtc.TrackSource.SOURCE_MICROPHONE,
            sample_rate=16000,
            num_channels=1,
        )
        nc = self._audio_stream_noise_cancellation()
        if nc is not None:
            audio_stream_kwargs["noise_cancellation"] = nc
            logger.info('bvc_noise_cancellation_enabled_on_inbound_audio')
        audio_stream = rtc.AudioStream.from_participant(**audio_stream_kwargs)
        stt_stream = stt_instance.stream()
        metered_stt = MeteredSttInput(stt_stream)
        vad_stream = vad_instance.stream()

        turn_id: List[Optional[str]] = [None]
        # Canonical is_final buffer + open interim (see deepgram_caption_buffer.py).
        # All STT providers route through this buffer; finalize is driven by the
        # STT-idle timer (armed on new text and on VAD END_OF_SPEECH).
        dg_buffer = DeepgramCaptionBuffer()
        seg_counter = [0]
        vad_speech_active = [False]
        stt_speech_active = [False]
        turn_start_time = [0.0]
        # Track cumulative speech seconds per turn for STT cost reporting
        seg_speech_start: List[float] = [0.0]
        turn_stt_seconds: List[float] = [0.0]
        last_live_publish: List[str] = [""]
        # Post-finalize residual guard: Deepgram keeps streaming trailing is_final/interim
        # events for an utterance we already committed. Without this, those trailing events
        # open a brand-new turn and re-render the same words as a duplicate bubble. Main never
        # hit this because it finalized only on VAD silence (after the stream went quiet).
        last_finalized_norm: List[str] = [""]
        last_finalized_at: List[float] = [0.0]

        def _residual_guard_sec() -> float:
            return min(max(_deepgram_stt_idle_ms() / 1000.0 + 1.5, 1.5), 5.0)

        def is_residual_after_finalize(candidate: str) -> bool:
            prev = last_finalized_norm[0]
            if not prev:
                return False
            if time.time() - last_finalized_at[0] > _residual_guard_sec():
                return False
            return is_residual_repeat(candidate, prev)

        def lane_context_pairs(lane: TargetLaneState) -> List[Tuple[str, str]]:
            """Rolling cross-turn pairs, plus the frozen in-utterance pair (most recent)."""
            pairs = list(lane.context_pairs)
            if lane.frozen_src and lane.frozen_tgt:
                pairs.append((lane.frozen_src, lane.frozen_tgt))
            return pairs

        async def publish_lane_translation_partial(lane: TargetLaneState, tgt_lang: str) -> None:
            orig_sample = dg_buffer.committed_text() or dg_buffer.live_text()
            await publish_lane(
                {
                    "type": "transcription",
                    "originalText": orig_sample,
                    "text": lane.display_translation(),
                    "language": tgt_lang,
                    "sourceLanguage": packet_source_lang_for_lane(tgt_lang, lane, orig_sample),
                    "participant_id": speaker_id,
                    "partial": True,
                    "final": False,
                    "timestamp": asyncio.get_event_loop().time(),
                    "transcriptionId": turn_id[0],
                    "sttProvider": stt_provider_name,
                },
                tgt_lang,
                is_same_language_lane=lane.is_same_language,
            )

        async def run_llm_stream(
            lane: TargetLaneState,
            tgt_lang: str,
            source_text: str,
            *,
            partial: bool,
            on_delta: Optional[Callable[[str], Awaitable[None]]] = None,
            llm_override: Optional[Any] = None,
            model_name: Optional[str] = None,
            provider_name: Optional[str] = None,
        ) -> Tuple[str, Any]:
            """One LLM streaming call. Returns (text, usage). Raises on failure."""
            active_llm = llm_override or lane.llm_instance
            if active_llm is None:
                raise RuntimeError("no LLM instance available for lane")
            context_pairs = context_pairs_for_translation_call(
                lane_context_pairs(lane),
                partial=partial,
            )
            src_lang_hint = (
                None if turn_is_multilingual[0] else (effective_source_lang[0] or configured_speaker_lang)
            )
            messages = build_translation_messages(
                target_lang_name=lane.target_lang_name,
                source_text=source_text,
                context_pairs=context_pairs,
                keyterms=_merge_terms([_translation_keyterms(), self.caption_keyterms]),
                domain_terms=_translation_domain_terms(),
                partial=partial,
                source_lang=src_lang_hint,
            )
            chat_ctx = ChatContext()
            for role, content in messages:
                chat_ctx.add_message(role=role, content=content)
            accumulated = ""
            last_usage = None
            t0 = time.perf_counter()
            ttft_ms: Optional[float] = None
            completion_cap = llm_completion_token_cap(source_text)
            try:
                stream = active_llm.chat(
                    chat_ctx=chat_ctx,
                    extra_kwargs={"max_completion_tokens": completion_cap},
                )
            except TypeError:
                # Older LiveKit OpenAI plugin without per-call extra_kwargs.
                stream = active_llm.chat(chat_ctx=chat_ctx)
            try:
                async for chunk in stream:
                    if getattr(chunk, "usage", None) is not None:
                        last_usage = chunk.usage
                    delta = chunk.delta.content if chunk.delta and chunk.delta.content else ""
                    if not delta:
                        continue
                    if ttft_ms is None:
                        ttft_ms = (time.perf_counter() - t0) * 1000.0
                    accumulated += delta
                    if on_delta is not None:
                        await on_delta(accumulated)
            finally:
                await stream.aclose()
            total_ms = (time.perf_counter() - t0) * 1000.0
            resolved_provider = provider_name or lane.llm_provider
            logger.info('translation_completed', extra={"count": len(source_text), "duration_ms": total_ms, "ttft_ms": ttft_ms, "provider": resolved_provider})
            return accumulated.strip(), last_usage

        def emit_llm_cost(
            lane: TargetLaneState,
            source_text: str,
            output_text: str,
            usage: Any,
            *,
            provider_override: Optional[str] = None,
            model_override: Optional[str] = None,
        ) -> None:
            """Fire-and-forget LLM cost event — never interrupts translation."""
            if not self.cost_reporter:
                return
            provider = provider_override or lane.llm_provider
            model = model_override or lane.llm_model or (
                _xai_llm_model() if provider == "xai" else _llm_model()
            )
            prompt_tok = getattr(usage, "prompt_tokens", None)
            if prompt_tok is None:
                prompt_tok = getattr(usage, "input_tokens", None)
            compl_tok = getattr(usage, "completion_tokens", None)
            if compl_tok is None:
                compl_tok = getattr(usage, "output_tokens", None)
            if prompt_tok is not None or compl_tok is not None:
                in_tok = int(prompt_tok or 0)
                out_tok = int(compl_tok or 0)
            else:
                # Estimate: ~4 chars/token
                in_tok = max(1, (200 + len(source_text)) // 4)
                out_tok = max(1, len(output_text) // 4)
            self._spawn_bg(self.cost_reporter.emit_llm(
                input_tokens=in_tok,
                output_tokens=out_tok,
                provider=provider,
                participant=speaker_id,
                model=model,
            ), during_shutdown=True)

        def maybe_freeze_lane(
            lane: TargetLaneState, tail_src: str, committed_snapshot: str, translation: str
        ) -> None:
            """Fold a sentence-complete (or >10-word clause-complete) tail into the frozen prefix."""
            frozen_chunk = freeze_lane_helper(lane, tail_src, committed_snapshot, translation)
            if not frozen_chunk:
                return
            # Speak the newly frozen remainder now instead of waiting for turn finalize;
            # finalize sends only the unspoken remainder (see tts_remainder).
            tts_lane = self.tts_lanes.get(lane.target_lang)
            if tts_lane is not None and not lane.is_same_language:
                chunk_to_speak = tts_remainder(lane.spoken_target, lane.frozen_tgt)
                lane.spoken_target = lane.frozen_tgt
                if chunk_to_speak:
                    self._spawn_bg(
                        tts_lane.enqueue_final(
                            speaker_id=speaker_id, text=chunk_to_speak, supersede=False
                        )
                    )

        async def translate_tail(
            lane: TargetLaneState, tgt_lang: str, tail_src: str, committed_snapshot: str
        ) -> None:
            """Translate the unfrozen source tail of the current utterance (FINAL path).

            Hardened: cache lookup, per-attempt timeout, automatic fallback model retry, latency metrics.
            Supersedes any interim local-agreement text for this lane.
            """
            if lane.llm_instance is None or not tail_src.strip():
                return
            if lane.interim_task and not lane.interim_task.done():
                lane.interim_task.cancel()
            lane.interim_candidate = ""

            cached = self._translation_cache.get(effective_source_lang[0], tgt_lang, tail_src)
            if cached is not None:
                lane.tail_translation = cached
                lane.interim_stable = ""
                maybe_freeze_lane(lane, tail_src, committed_snapshot, cached)
                await publish_lane_translation_partial(lane, tgt_lang)
                logger.info('translation_latency_cached_true_chars', extra={"count": len(tail_src)})
                return

            async def on_delta(accumulated: str) -> None:
                lane.tail_translation = accumulated
                await publish_lane_translation_partial(lane, tgt_lang)

            last_err: Optional[BaseException] = None
            for attempt in (1, 2):
                llm_override = None
                attempt_provider = lane.llm_provider
                model_label = lane.llm_model or (
                    _xai_llm_model() if attempt_provider == "xai" else _llm_model()
                )
                if attempt == 2:
                    if lane.llm_provider == "xai":
                        oai_fb_model = _llm_model()
                        if lane.fallback_llm_instance is None:
                            lane.fallback_llm_instance = self._create_openai_llm_instance(
                                oai_fb_model, f"{L}→{tgt_lang}(openai-fallback)"
                            )
                        if lane.fallback_llm_instance is not None:
                            llm_override = lane.fallback_llm_instance
                            attempt_provider = "openai"
                            model_label = oai_fb_model
                    else:
                        fb_model = _llm_fallback_model()
                        if fb_model and fb_model != _llm_model():
                            if lane.fallback_llm_instance is None:
                                lane.fallback_llm_instance = self._create_openai_llm_instance(
                                    fb_model, f"{L}→{tgt_lang}(fallback)"
                                )
                            if lane.fallback_llm_instance is not None:
                                llm_override = lane.fallback_llm_instance
                                attempt_provider = "openai"
                                model_label = fb_model
                try:
                    result, usage = await asyncio.wait_for(
                        run_llm_stream(
                            lane,
                            tgt_lang,
                            tail_src,
                            partial=False,
                            on_delta=on_delta,
                            llm_override=llm_override,
                            model_name=model_label,
                            provider_name=attempt_provider,
                        ),
                        timeout=_llm_timeout_sec(),
                    )
                    if not result:
                        raise RuntimeError("empty translation result")
                    lane.tail_translation = result
                    lane.interim_stable = ""
                    self._translation_cache.put(effective_source_lang[0], tgt_lang, tail_src, result)
                    maybe_freeze_lane(lane, tail_src, committed_snapshot, result)
                    emit_llm_cost(
                        lane,
                        tail_src,
                        result,
                        usage,
                        provider_override=attempt_provider,
                        model_override=model_label,
                    )
                    return
                except asyncio.CancelledError:
                    raise
                except (asyncio.TimeoutError, Exception) as e:  # noqa: BLE001
                    last_err = e
                    logger.warning('translation_attempt_failed', extra={"error_type": type(e).__name__})
            logger.error('translation_failed_after_retries_degrading')
            lane.tail_translation = lane.interim_stable or tail_src
            lane.interim_stable = ""

        async def run_interim_translation(
            lane: TargetLaneState, tgt_lang: str, tail_src: str
        ) -> None:
            """Simultaneous-MT local agreement (LA-2) on the live interim transcript.

            Translate the unfrozen tail; display only the word-prefix that two
            consecutive candidate translations agree on, so live translated text
            never flickers or retracts. Final (is_final) translations supersede.
            """
            try:
                cached = self._translation_cache.get(effective_source_lang[0], tgt_lang, tail_src)
                if cached is not None:
                    candidate = cached
                else:
                    candidate, usage = await asyncio.wait_for(
                        run_llm_stream(lane, tgt_lang, tail_src, partial=True),
                        timeout=_llm_timeout_sec(),
                    )
                    emit_llm_cost(lane, tail_src, candidate, usage)
                if not candidate:
                    return
                # First interim call of the turn/sentence has no prior candidate
                # to agree with — display it immediately so live translation
                # appears on the first interim (~400ms) instead of waiting for a
                # second LLM round-trip. Subsequent calls advance monotonically.
                if not lane.interim_candidate:
                    stable = candidate
                else:
                    agreed = stable_common_prefix(lane.interim_candidate, candidate)
                    stable = agreed if len(agreed) >= len(lane.interim_stable) else candidate
                lane.interim_candidate = candidate
                if len(stable) > len(lane.interim_stable):
                    lane.interim_stable = stable
                    await publish_lane_translation_partial(lane, tgt_lang)
            except asyncio.CancelledError:
                raise
            except Exception as e:  # noqa: BLE001
                # Interim translation is best-effort — the FINAL path has retries.
                logger.debug('interim_translation_skipped')

        def schedule_interim_translations() -> None:
            """Fan out live-translation attempts; at most one in flight per lane."""
            if not _interim_translation_enabled():
                return
            if self.caption_mode == "transcription_only" or use_gladia_native_translation[0]:
                return
            live_src = dg_buffer.live_text()
            if not live_src.strip():
                return
            now = time.time()
            min_interval = _interim_translation_min_interval_ms() / 1000.0
            for tgt, lane in lanes.items():
                if lane.is_same_language or lane.llm_instance is None:
                    continue
                # A FINAL tail translation in flight supersedes interim work.
                if lane.current_task and not lane.current_task.done():
                    continue
                if lane.interim_task and not lane.interim_task.done():
                    continue
                if now - lane.last_interim_at < min_interval:
                    continue
                tail_src = split_tail(live_src, lane.frozen_src)
                # Need a couple of words before spending an LLM call; identical text
                # to the last attempt can't produce new agreement.
                if len(tail_src.split()) < 2 or tail_src == lane.last_interim_src:
                    continue
                lane.last_interim_at = now
                lane.last_interim_src = tail_src
                lane.interim_task = asyncio.create_task(
                    run_interim_translation(lane, tgt, tail_src)
                )

        finalize_lock = asyncio.Lock()

        async def finalize_turn() -> None:
            # Reentrancy guard: reachable from the STT-idle timer, the Gladia
            # translation debounce, cross-speaker finalize_now, Gladia
            # START_OF_SPEECH, and pipeline teardown — without this lock two
            # interleaved runs double-publish the same FINAL or clear the buffer
            # mid-publish.
            async with finalize_lock:
                if turn_id[0] is None:
                    return
                await _finalize_turn_locked()

        async def _finalize_turn_locked() -> None:
            await reconcile_lanes()
            finalize_t0 = time.perf_counter()

            dg_buffer.commit_pending_interim()
            full_original = dg_buffer.committed_text()
            tid = turn_id[0]
            if not full_original:
                turn_id[0] = None
                return

            last_finalized_norm[0] = full_original.strip().lower()
            last_finalized_at[0] = time.time()

            async def finalize_lane(tgt: str, lane: TargetLaneState) -> None:
                # Per-lane isolation: wait only on THIS lane's in-flight translations
                # (bounded), so one slow target language never delays other lanes'
                # finals. translate_tail's own timeout+retry caps task lifetime; the
                # wait_for here is a hard backstop.
                if lane.interim_task and not lane.interim_task.done():
                    lane.interim_task.cancel()
                pending = [t for t in lane.pending_translate_tasks if not t.done()]
                if pending:
                    try:
                        await asyncio.wait_for(
                            asyncio.gather(*pending, return_exceptions=True),
                            timeout=_llm_timeout_sec() * 2 + 1.0,
                        )
                    except asyncio.TimeoutError:
                        logger.warning('finalize_translation_exceeded_hard_cap_cancelling')
                        for t in pending:
                            if not t.done():
                                t.cancel()
                if lane.is_same_language:
                    full_translated = full_original
                elif use_gladia_native_translation[0]:
                    full_translated = " ".join(p for p in lane.turn_translated_parts if p)
                else:
                    unfrozen_tail = split_tail(full_original, lane.frozen_src)
                    # If sentence 1 froze into frozen_tgt, check whether the unfrozen
                    # trailing clause (`unfrozen_tail`) has been translated into
                    # `lane.tail_translation`. Previously `_translation_covers_thought`
                    # checked `full_original` vs `full_translated`, which passed whenever
                    # sentence 1 alone was >=55% of the turn and silently dropped sentence 2!
                    if (
                        lane.llm_instance is not None
                        and lane.frozen_tgt
                        and unfrozen_tail.strip()
                        and unfrozen_tail.strip() != full_original.strip()
                        and not _translation_covers_thought(unfrozen_tail, lane.tail_translation)
                    ):
                        cached_tail = self._translation_cache.get(
                            effective_source_lang[0], tgt, unfrozen_tail
                        )
                        if cached_tail is not None:
                            lane.tail_translation = cached_tail
                        else:
                            try:
                                tail_res, tail_usage = await asyncio.wait_for(
                                    run_llm_stream(lane, tgt, unfrozen_tail, partial=False),
                                    timeout=_llm_timeout_sec(),
                                )
                                if tail_res:
                                    lane.tail_translation = tail_res
                                    self._translation_cache.put(
                                        effective_source_lang[0], tgt, unfrozen_tail, tail_res
                                    )
                                    emit_llm_cost(lane, unfrozen_tail, tail_res, tail_usage)
                            except asyncio.CancelledError:
                                raise
                            except Exception as e:  # noqa: BLE001
                                logger.warning('finalize_tail_translation_failed', extra={"error_type": type(e).__name__})

                    full_translated = lane.display_translation()
                    if (
                        lane.llm_instance is not None
                        and not _translation_covers_thought(full_original, full_translated)
                    ):
                        # Lane joined mid-turn (or switched mid-turn) so full_original
                        # needs a single whole-turn translation pass.
                        cached = self._translation_cache.get(effective_source_lang[0], tgt, full_original)
                        if cached is not None:
                            full_translated = cached
                        else:
                            try:
                                result, usage = await asyncio.wait_for(
                                    run_llm_stream(lane, tgt, full_original, partial=False),
                                    timeout=_llm_timeout_sec(),
                                )
                                if result:
                                    full_translated = result
                                    self._translation_cache.put(
                                        effective_source_lang[0], tgt, full_original, result
                                    )
                                    emit_llm_cost(lane, full_original, result, usage)
                            except asyncio.CancelledError:
                                raise
                            except Exception as e:  # noqa: BLE001
                                logger.warning('last_chance_finalize_translation_failed', extra={"error_type": type(e).__name__})
                has_translation = full_original.strip().lower() != (full_translated or "").strip().lower()
                await publish_lane(
                    {
                        "type": "transcription",
                        "text": full_translated or full_original,
                        "originalText": full_original,
                        "language": tgt,
                        "sourceLanguage": packet_source_lang_for_lane(tgt, lane, full_original),
                        "participant_id": speaker_id,
                        "partial": False,
                        "final": True,
                        "timestamp": asyncio.get_event_loop().time(),
                        "hasTranslation": has_translation,
                        "transcriptionId": tid,
                        "sttProvider": stt_provider_name,
                    },
                    tgt,
                    is_same_language_lane=lane.is_same_language,
                    reliable=True,
                )
                # Rolling context for the next utterance (foreign lanes only).
                if not lane.is_same_language and has_translation and full_translated:
                    lane.context_pairs.append((full_original, full_translated))
                tts_lane = self.tts_lanes.get(tgt)
                if tts_lane is not None and not lane.is_same_language:
                    # Frozen sentences and pause-flushed clauses were already queued —
                    # speak only what TTS hasn't seen yet (no repeats).
                    final_target = full_translated or full_original
                    tts_text = tts_remainder(lane.spoken_target, final_target)
                    lane.spoken_target = final_target
                    if tts_text:
                        try:
                            await tts_lane.enqueue_final(
                                speaker_id=speaker_id,
                                text=tts_text,
                                supersede=False,
                            )
                        except Exception as e:
                            logger.warning('tts_enqueue_failed', extra={"error_type": type(e).__name__})
                logger.info('turn_final_ms')

            results = await asyncio.gather(
                *(finalize_lane(tgt, lane) for tgt, lane in lanes.items()),
                return_exceptions=True,
            )
            for r in results:
                if isinstance(r, BaseException):
                    logger.error('finalize_lane_failed')

            if (
                self.demo_orchestrator
                and full_original
                and not is_likely_agent_identity(speaker_id)
            ):
                self._spawn_bg(
                    self.demo_orchestrator.on_user_final(
                        speaker_id, full_original, tid
                    )
                )

            dg_buffer.clear()
            for lane in lanes.values():
                lane.pending_translate_tasks.clear()
                lane.current_task = None
                lane.interim_task = None
                lane.turn_translated_parts.clear()
                lane.reset_turn()
            gladia_satisfied_targets.clear()
            interjected_during_turn[0] = False
            turn_is_multilingual[0] = False
            turn_seen_langs.clear()
            effective_source_lang[0] = configured_speaker_lang
            source_flip_pending[0] = ""
            source_flip_count[0] = 0
            turn_id[0] = None
            await reconcile_lanes()

        async def start_new_turn() -> None:
            turn_is_multilingual[0] = False
            turn_seen_langs.clear()
            effective_source_lang[0] = configured_speaker_lang
            source_flip_pending[0] = ""
            source_flip_count[0] = 0
            await reconcile_lanes()
            for lane in lanes.values():
                lane.cancel_inflight()
                for t in list(lane.pending_translate_tasks):
                    t.cancel()
                if lane.pending_translate_tasks:
                    await asyncio.gather(*lane.pending_translate_tasks, return_exceptions=True)
                lane.pending_translate_tasks.clear()
                lane.current_task = None
                lane.interim_task = None
                lane.turn_translated_parts.clear()
                lane.reset_turn()
            gladia_satisfied_targets.clear()
            seg_counter[0] += 1
            turn_id[0] = f"{speaker_id}-turn-{seg_counter[0]}-{int(asyncio.get_event_loop().time() * 1000)}"
            dg_buffer.clear()
            turn_start_time[0] = asyncio.get_event_loop().time()
            turn_stt_seconds[0] = 0.0
            seg_speech_start[0] = 0.0
            last_live_publish[0] = ""
            # NOTE: do NOT commit other speakers' open bubbles here. Cross-talk makes
            # both pipelines "start turns" off the same audio, and committing a Gladia
            # bubble mid-revision freezes half-revised text into the transcript
            # (observed live: the same phrase stitched 3x into one caption).

        stt_idle_task: List[Optional[asyncio.Task]] = [None]
        tts_pause_flush_task: List[Optional[asyncio.Task]] = [None]
        gladia_trans_finalize_task: List[Optional[asyncio.Task]] = [None]
        # Normalized target langs whose Gladia translation FINAL arrived this turn.
        gladia_satisfied_targets: Set[str] = set()
        last_stt_text_at: List[float] = [0.0]

        def gladia_expected_targets() -> Set[str]:
            return {
                self._normalize_language_code(t)
                for t, lane in lanes.items()
                if not lane.is_same_language
            }

        async def cancel_gladia_translation_finalize() -> None:
            pending = gladia_trans_finalize_task[0]
            if pending and not pending.done():
                pending.cancel()
                try:
                    await pending
                except (asyncio.CancelledError, Exception):
                    pass
            gladia_trans_finalize_task[0] = None

        def arm_gladia_translation_finalize() -> None:
            """Gladia emits one FINAL per translation target.

            Finalize immediately once every cross-language lane has its translation;
            otherwise wait a grace period for the remaining targets so a slow second
            language doesn't get committed empty.
            """
            if not use_gladia_native_translation[0] or not turn_id[0]:
                return
            pending = gladia_trans_finalize_task[0]
            if pending and not pending.done():
                pending.cancel()

            all_satisfied = gladia_expected_targets() <= gladia_satisfied_targets

            async def _run() -> None:
                try:
                    await asyncio.sleep(0.1 if all_satisfied else _gladia_translation_grace_sec())
                    if turn_id[0] and dg_buffer.has_content():
                        await finalize_turn()
                except asyncio.CancelledError:
                    raise
                except Exception as e:
                    logger.warning('gladia_translation_finalize_failed', extra={"error_type": type(e).__name__})

            gladia_trans_finalize_task[0] = asyncio.create_task(_run())

        async def cancel_stt_idle_finalize() -> None:
            pending = stt_idle_task[0]
            if pending and not pending.done():
                pending.cancel()
                try:
                    await pending
                except (asyncio.CancelledError, Exception):
                    pass
            stt_idle_task[0] = None

        async def cancel_tts_pause_flush() -> None:
            pending = tts_pause_flush_task[0]
            if pending and not pending.done():
                pending.cancel()
                try:
                    await pending
                except (asyncio.CancelledError, Exception):
                    pass
            tts_pause_flush_task[0] = None

        def maybe_flush_stt() -> None:
            if not _stt_stream_supports_flush(stt_provider_name):
                return
            try:
                stt_stream.flush()
            except Exception:
                pass

        async def flush_unspoken_tts_lanes() -> None:
            """Flush unspoken translated text to TTS on a ~750ms speech pause without closing the caption bubble."""
            if not turn_id[0] or not dg_buffer.has_content():
                return
            live_src = dg_buffer.committed_text() or dg_buffer.live_text()
            if not live_src.strip():
                return

            async def _flush_one_lane(tgt: str, lane: TargetLaneState) -> None:
                if lane.is_same_language:
                    return
                tts_lane = self.tts_lanes.get(tgt)
                if tts_lane is None:
                    return
                if lane.current_task and not lane.current_task.done():
                    try:
                        await asyncio.wait_for(
                            asyncio.shield(lane.current_task),
                            timeout=min(2.0, _llm_timeout_sec()),
                        )
                    except Exception:
                        pass
                unfrozen_tail = split_tail(live_src, lane.frozen_src)
                if (
                    lane.llm_instance is not None
                    and unfrozen_tail.strip()
                    and not _translation_covers_thought(unfrozen_tail, lane.tail_translation)
                ):
                    cached = self._translation_cache.get(
                        effective_source_lang[0], tgt, unfrozen_tail
                    )
                    if cached is not None:
                        lane.tail_translation = cached
                    else:
                        try:
                            res, usage = await asyncio.wait_for(
                                run_llm_stream(lane, tgt, unfrozen_tail, partial=False),
                                timeout=_llm_timeout_sec(),
                            )
                            if res:
                                lane.tail_translation = res
                                self._translation_cache.put(
                                    effective_source_lang[0], tgt, unfrozen_tail, res
                                )
                                emit_llm_cost(lane, unfrozen_tail, res, usage)
                        except asyncio.CancelledError:
                            raise
                        except Exception as e:
                            logger.debug('tts_pause_flush_translation_skipped')

                full_text = lane.display_translation()
                if not full_text.strip():
                    return
                delta = tts_remainder(lane.spoken_target, full_text)
                if not delta:
                    return
                lane.spoken_target = full_text
                try:
                    await tts_lane.enqueue_final(
                        speaker_id=speaker_id,
                        text=delta,
                        supersede=False,
                    )
                    logger.info('early_tts_pause_flush_ms')
                except Exception as e:
                    logger.warning('early_tts_pause_flush_enqueue_failed', extra={"error_type": type(e).__name__})

            await asyncio.gather(
                *(_flush_one_lane(tgt, lane) for tgt, lane in list(lanes.items())),
                return_exceptions=True,
            )

        async def schedule_tts_pause_flush() -> None:
            try:
                flush_ms = _deepgram_tts_pause_flush_ms()
                flush_sec = flush_ms / 1000.0
                await asyncio.sleep(flush_sec)
                if not turn_id[0] or not dg_buffer.has_content():
                    return
                if vad_speech_active[0]:
                    return
                if time.time() - last_stt_text_at[0] < flush_sec * 0.85:
                    return
                maybe_flush_stt()
                await asyncio.sleep(0.1)
                if turn_id[0] and dg_buffer.has_content() and not vad_speech_active[0]:
                    await flush_unspoken_tts_lanes()
            except asyncio.CancelledError:
                raise

        def arm_tts_pause_flush() -> None:
            if stt_provider_name == "gladia" or not _tts_enabled():
                return
            if not turn_id[0]:
                return
            pending = tts_pause_flush_task[0]
            if pending and not pending.done():
                pending.cancel()
            tts_pause_flush_task[0] = asyncio.create_task(schedule_tts_pause_flush())

        def arm_stt_idle_finalize() -> None:
            """Finalize when the transcript stops changing (not when audio is silent).

            Works for every STT provider: Deepgram arms this on its END_OF_SPEECH,
            providers without speech_final (e.g. OpenAI gpt-4o-transcribe) arm it on
            VAD END_OF_SPEECH and on each new caption.

            Gladia emits one utterance per FINAL+END_OF_SPEECH — idle finalize is skipped.
            """
            if stt_provider_name == "gladia":
                return
            if not turn_id[0]:
                return
            pending = stt_idle_task[0]
            if pending and not pending.done():
                pending.cancel()
            stt_idle_task[0] = asyncio.create_task(schedule_stt_idle_finalize())
            arm_tts_pause_flush()

        def touch_stt_activity() -> None:
            last_stt_text_at[0] = time.time()
            if stt_provider_name != "gladia":
                arm_stt_idle_finalize()

        async def schedule_stt_idle_finalize() -> None:
            try:
                effective_idle_ms = stt_idle_timeout_ms(
                    dg_buffer.live_text(), base_idle_ms=_deepgram_stt_idle_ms()
                )
                idle_sec = effective_idle_ms / 1000.0
                await asyncio.sleep(idle_sec)
                if not turn_id[0] or not dg_buffer.has_content():
                    return
                if vad_speech_active[0]:
                    logger.debug('deferring_stt_idle_finalize_while_vad_speech_is_active')
                    arm_stt_idle_finalize()
                    return
                if time.time() - last_stt_text_at[0] < idle_sec * 0.85:
                    return
                logger.info('stt_idle_finalize_ms_without_new_words')
                maybe_flush_stt()
                await asyncio.sleep(0.15)
                if turn_id[0] and dg_buffer.has_content() and not vad_speech_active[0]:
                    await finalize_turn()
            except asyncio.CancelledError:
                logger.debug('stt_idle_finalize_cancelled_new_speech')
                raise

        async def cancel_finalization() -> None:
            await cancel_tts_pause_flush()
            await cancel_stt_idle_finalize()
            await cancel_gladia_translation_finalize()

        def lane_live_text(lane: TargetLaneState, display_text: str) -> str:
            """Foreign-language lanes never echo source-language STT — show the
            frozen + live translation (interim local-agreement text included)."""
            if lane.is_same_language:
                return display_text
            if use_gladia_native_translation[0]:
                return " ".join(p for p in lane.turn_translated_parts if p).strip()
            return lane.display_translation()

        async def publish_live_partial(display_text: str) -> None:
            """Fire-and-forget partial publish so STT recv loop is never blocked on data channel I/O."""
            if not display_text.strip():
                return
            await asyncio.gather(*[
                publish_lane(
                    {
                        "type": "transcription",
                        "originalText": display_text,
                        "text": lane_live_text(lane, display_text),
                        "language": tgt,
                        "sourceLanguage": packet_source_lang_for_lane(tgt, lane, display_text),
                        "participant_id": speaker_id,
                        "partial": True,
                        "final": False,
                        "timestamp": asyncio.get_event_loop().time(),
                        "transcriptionId": turn_id[0],
                        "sttProvider": stt_provider_name,
                    },
                    tgt,
                    is_same_language_lane=lane.is_same_language,
                )
                for tgt, lane in lanes.items()
            ])

        def schedule_live_partial(display_text: str) -> None:
            normalized = display_text.strip()
            if not normalized or normalized == last_live_publish[0]:
                return
            last_live_publish[0] = normalized
            touch_stt_activity()

            async def _run() -> None:
                try:
                    await publish_live_partial(normalized)
                except Exception as e:
                    logger.warning('live_partial_publish_failed', extra={"error_type": type(e).__name__})

            asyncio.create_task(_run())

        async def ensure_lanes_for_caption() -> None:
            if not turn_id[0]:
                await start_new_turn()
            if not lanes:
                await reconcile_lanes()

        async def feed_audio() -> None:
            # Always stream audio to STT (including silence). Gating STT on VAD caused
            # missed interim partials after brief pauses — only utterance finals arrived.
            async for ev in audio_stream:
                vad_stream.push_frame(ev.frame)
                metered_stt.push_frame(ev.frame)

        async def finalize_now() -> None:
            await cancel_finalization()
            if not turn_id[0]:
                return
            try:
                maybe_flush_stt()
                # Brief window for flushed finals; commit_pending_interim preserves
                # any remaining open_interim words if flush hasn't landed yet.
                await asyncio.sleep(0.15 if _stt_stream_supports_flush(stt_provider_name) else 0.0)
            except Exception:
                pass
            if turn_id[0]:
                await finalize_turn()

        def has_open_turn() -> bool:
            if turn_id[0] is None:
                return False
            return dg_buffer.has_content()

        def is_vad_active() -> bool:
            return bool(vad_speech_active[0])

        def idle_seconds() -> float:
            if last_stt_text_at[0] <= 0:
                return 999.0
            return max(0.0, time.time() - last_stt_text_at[0])

        interjected_during_turn: List[bool] = [False]

        def mark_interjected() -> None:
            if turn_id[0] and dg_buffer.has_content():
                interjected_during_turn[0] = True

        caption_session = SpeakerCaptionSession(
            speaker_id=speaker_id,
            finalize_now=finalize_now,
            has_open_turn=has_open_turn,
            is_vad_active=is_vad_active,
            idle_seconds=idle_seconds,
            mark_interjected=mark_interjected,
        )
        await self._register_caption_session(caption_session)

        async def note_detected_language(
            speech_data: Any, *, is_final: bool, text: str = ""
        ) -> None:
            # Deepgram `multi` and xAI (language omitted) both tag SpeechData
            # with the detected language. Gladia keeps its own translation path.
            if stt_provider_name not in {"deepgram", "xai"}:
                return
            room_langs = list(self.participant_languages.values())
            detected = resolve_detected_language(
                speech_data,
                text=text,
                configured_lang=configured_speaker_lang,
                room_langs=room_langs,
            )
            word_count = len((text or "").split())
            if detected and (is_final or word_count >= 2 or is_non_latin_language(detected)):
                turn_seen_langs.add(detected)

            # Check if the open turn itself now mixes languages/scripts
            live_turn_text = join_nonempty(dg_buffer.live_text(), text)
            became_multilingual = False
            if not turn_is_multilingual[0] and (
                len(turn_seen_langs) > 1 or text_has_mixed_languages(live_turn_text, room_langs)
            ):
                turn_is_multilingual[0] = True
                became_multilingual = True

            prev = effective_source_lang[0]
            new_eff, pending, count, flipped = next_source_flip(
                prev,
                detected,
                source_flip_pending[0],
                source_flip_count[0],
                is_final=is_final,
                word_count=word_count,
                required=2,
            )
            source_flip_pending[0] = pending
            source_flip_count[0] = count
            if not flipped:
                if became_multilingual:
                    last_live_publish[0] = ""
                    await reconcile_lanes()
                return

            had_prior_turn_content = dg_buffer.has_content()
            if had_prior_turn_content:
                turn_is_multilingual[0] = True

            effective_source_lang[0] = new_eff
            logger.info('codeswitch_source_detected_is_final_words_multilingual_turn')
            last_live_publish[0] = ""
            for lane in lanes.values():
                lane.cancel_inflight()
                lane.pending_translate_tasks.clear()
                lane.current_task = None
                lane.interim_task = None
                lane.turn_translated_parts.clear()
                if not had_prior_turn_content:
                    lane.reset_turn()
                else:
                    # Preserve frozen_src / frozen_tgt from the first half of the
                    # turn so mid-turn code-switching doesn't erase earlier sentences!
                    lane.interim_candidate = ""
                    lane.interim_stable = ""
                    lane.last_interim_src = ""
            await reconcile_lanes()

        async def process_vad() -> None:
            from livekit.agents.vad import VADEventType

            async for vad_event in vad_stream:
                if vad_event.type == VADEventType.START_OF_SPEECH:
                    seg_speech_start[0] = time.time()
                    await cancel_finalization()
                    vad_speech_active[0] = True
                    last_finalized_norm[0] = ""
                    if not turn_id[0]:
                        await start_new_turn()
                    logger.debug('speech_started_vad')
                elif vad_event.type == VADEventType.END_OF_SPEECH:
                    if seg_speech_start[0] > 0:
                        turn_stt_seconds[0] += time.time() - seg_speech_start[0]
                        seg_speech_start[0] = 0.0
                    vad_speech_active[0] = False
                    logger.debug('speech_ended_vad')
                    maybe_flush_stt()
                    stt_speech_active[0] = False
                    # Drives finalize for providers that never emit STT END_OF_SPEECH
                    # (e.g. OpenAI gpt-4o-transcribe); harmless re-arm for Deepgram.
                    arm_stt_idle_finalize()

        async def process_stt() -> None:
            async for stt_event in stt_stream:
                alt = stt_event.alternatives
                ev_type = stt_event.type

                if ev_type == SpeechEventType.START_OF_SPEECH:
                    await cancel_finalization()
                    stt_speech_active[0] = True
                    last_finalized_norm[0] = ""
                    if (
                        stt_provider_name == "gladia"
                        and turn_id[0]
                        and dg_buffer.has_content()
                    ):
                        await finalize_turn()
                    if not turn_id[0]:
                        await start_new_turn()
                    logger.debug('speech_started_stt')
                    continue

                if ev_type == SpeechEventType.END_OF_SPEECH:
                    stt_speech_active[0] = False
                    if stt_provider_name == "gladia":
                        logger.debug('stt_end_of_speech_gladia_finalized_on_final')
                        continue
                    logger.debug('stt_end_of_speech_waiting_ms_stt_idle_before_finalize')
                    maybe_flush_stt()
                    arm_stt_idle_finalize()
                    continue

                if not alt:
                    continue
                speech_data = alt[0]
                text = speech_data.text.strip()
                if not text:
                    continue

                if ev_type == SpeechEventType.INTERIM_TRANSCRIPT:
                    if turn_id[0] is None and is_residual_after_finalize(text):
                        logger.info('residual_interim_dropped')
                        continue
                    await ensure_lanes_for_caption()
                    self._spawn_bg(
                        self._finalize_other_speakers(
                            speaker_id,
                            is_final=False,
                            word_count=len(text.split()),
                            interjector_vad_active=bool(vad_speech_active[0]),
                        )
                    )
                    await note_detected_language(speech_data, is_final=False, text=text)
                    display_text = dg_buffer.on_interim(text)
                    schedule_live_partial(display_text)
                    schedule_interim_translations()

                elif ev_type == SpeechEventType.FINAL_TRANSCRIPT:
                    if turn_id[0] is None and is_residual_after_finalize(text):
                        logger.debug('residual_final_after_finalize_ignored')
                        continue
                    await ensure_lanes_for_caption()
                    self._spawn_bg(
                        self._finalize_other_speakers(
                            speaker_id,
                            is_final=True,
                            word_count=len(text.split()),
                            interjector_vad_active=bool(vad_speech_active[0]),
                        )
                    )
                    await note_detected_language(speech_data, is_final=True, text=text)

                    if (
                        stt_provider_name == "gladia"
                        and use_gladia_native_translation[0]
                        and _is_gladia_translation_final(speech_data)
                    ):
                        original = _gladia_source_text(speech_data, text)
                        translated = text.strip()
                        target_norm = _speech_data_language_code(speech_data)
                        # Late straggler for an already-committed turn (e.g. second
                        # target language landing after finalize) — don't reopen it.
                        if turn_id[0] is None and is_residual_after_finalize(original):
                            logger.debug('late_gladia_translation_after_finalize_dropped')
                            continue
                        display_text, seg_idx, segment = dg_buffer.on_utterance_final(original)
                        if seg_idx < 0 and not display_text.strip():
                            continue
                        matched_lane = False
                        for tgt, lane in lanes.items():
                            if lane.is_same_language:
                                continue
                            if self._normalize_language_code(tgt) != target_norm:
                                continue
                            lane.turn_translated_parts = [translated]
                            gladia_satisfied_targets.add(target_norm)
                            matched_lane = True
                            logger.info('gladia_translation_final')
                            break
                        if not matched_lane:
                            logger.warning('gladia_translation_for_no_matching_lane')
                        schedule_live_partial(display_text or original)
                        arm_gladia_translation_finalize()
                        continue

                    if stt_provider_name == "gladia":
                        display_text, seg_idx, segment = dg_buffer.on_utterance_final(text)
                    else:
                        start_t, end_t = _speech_times(speech_data)
                        display_text, seg_idx, segment = dg_buffer.on_final_segment(
                            text, start_time=start_t, end_time=end_t
                        )
                    if seg_idx < 0:
                        if display_text.strip():
                            schedule_live_partial(display_text)
                        continue
                    logger.info('is_final_seg')
                    committed_snapshot = dg_buffer.committed_text()
                    for tgt, lane in lanes.items():
                        if lane.is_same_language:
                            if stt_provider_name == "gladia":
                                lane.turn_translated_parts = [segment]
                            else:
                                while len(lane.turn_translated_parts) <= seg_idx:
                                    lane.turn_translated_parts.append("")
                                lane.turn_translated_parts[seg_idx] = segment
                        if (
                            not lane.is_same_language
                            and self.caption_mode != "transcription_only"
                            and not use_gladia_native_translation[0]
                        ):
                            # Translate the full unfrozen tail of the utterance (not just
                            # this segment) so the target text reads as one sentence.
                            # A newer is_final supersedes any in-flight translation —
                            # cancel it so a slower stale result can't overwrite newer text.
                            tail_src = split_tail(committed_snapshot, lane.frozen_src)
                            if not tail_src.strip():
                                continue
                            if lane.current_task and not lane.current_task.done():
                                lane.current_task.cancel()
                            task = asyncio.create_task(
                                translate_tail(lane, tgt, tail_src, committed_snapshot)
                            )
                            lane.current_task = task
                            lane.pending_translate_tasks.append(task)
                    schedule_live_partial(display_text)
                    # Simultaneous talk-over split: another speaker spoke while this
                    # turn was active. Now that this clause (is_final) is complete,
                    # close this bubble so any continuation appears below the other
                    # speaker's bubble (A part 1 -> B -> A part 2).
                    if interjected_during_turn[0] and committed_snapshot.strip():
                        interjected_during_turn[0] = False
                        logger.info('clause_boundary_split_after_simultaneous_interjection_words', extra={"count": len(committed_snapshot.split())})
                        await finalize_turn()
                        continue
                    # Long-turn bubble break: close at a sentence boundary once
                    # the turn is too old/wordy, so monologues don't grow one
                    # endless bubble (and TTS doesn't wait for the full turn).
                    _turn_age = (
                        asyncio.get_event_loop().time() - turn_start_time[0]
                        if turn_start_time[0]
                        else 0.0
                    )
                    if should_break_turn(
                        committed_snapshot,
                        _turn_age,
                        max_age_sec=_turn_max_sec(),
                        max_words=_turn_max_words(),
                    ):
                        logger.info('turn_break_at_sentence_boundary_age_s_words', extra={"count": len(committed_snapshot.split())})
                        await finalize_turn()
                        continue
                    if stt_provider_name == "gladia" and not use_gladia_native_translation[0]:
                        await finalize_turn()
                    continue

        was_cancelled = False
        pipeline_started_at = time.time()
        # FIRST_COMPLETED: if any leg exits (e.g. the STT websocket drops and
        # process_stt returns), tear the others down instead of waiting forever
        # on feed_audio — otherwise the pipeline hangs silently with dead STT.
        legs = [
            asyncio.create_task(feed_audio(), name=f"{speaker_id}-feed-audio"),
            asyncio.create_task(process_vad(), name=f"{speaker_id}-vad"),
            asyncio.create_task(process_stt(), name=f"{speaker_id}-stt"),
        ]
        try:
            done, _pending = await asyncio.wait(legs, return_when=asyncio.FIRST_COMPLETED)
            for t in done:
                exc = t.exception() if not t.cancelled() else None
                if exc is not None:
                    raise exc
            logger.warning('pipeline_leg_ended_stt_stream_closed_exiting_for_restart')
        except asyncio.CancelledError:
            was_cancelled = True
            logger.info('speaker_pipeline_cancelled')
        except Exception as e:
            logger.error('pipeline_error', extra={"error_type": type(e).__name__})
        finally:
            # Cancel every leg before yielding: a room handler awaiting this
            # pipeline can itself be cancelled again during room shutdown.
            for task in legs:
                if not task.done():
                    task.cancel()
            # push_frame and its meter update are synchronous; the cancelled
            # feed cannot accept more PCM before its next cancellation point.
            # Register the final report before any await so repeated cancellation
            # cannot lose it. Lifecycle shutdown drains these protected tasks.
            streamed_seconds = metered_stt.duration_seconds
            if self.cost_reporter and streamed_seconds > 0:
                self._spawn_bg(
                    self.cost_reporter.emit_stt(
                        duration_seconds=streamed_seconds,
                        provider=stt_provider_name,
                        participant=speaker_id,
                        language=effective_source_lang[0],
                    ),
                    during_shutdown=True,
                )
            await asyncio.gather(*legs, return_exceptions=True)
            await self._unregister_caption_session(speaker_id)
            if turn_id[0]:
                try:
                    await finalize_turn()
                except Exception as e:
                    logger.warning('finalize_on_teardown_failed', extra={"error_type": type(e).__name__})
            await stt_stream.aclose()
            await vad_stream.aclose()
            await audio_stream.aclose()
            if not was_cancelled:
                lifetime = time.time() - pipeline_started_at
                if lifetime < 20.0:
                    # Died right after start → the provider itself is rejecting us
                    # (e.g. Gladia 429: free tier = 1 concurrent live session). Retrying
                    # the same provider would fail forever — skip it next attempt so the
                    # fallback ladder (deepgram/openai) keeps captions alive.
                    self._stt_skip_providers.setdefault(speaker_id, set()).add(stt_provider_name)
                    logger.error('stt_provider_failed_s_after_start_falling_back_to_next_provider_if_this_is_gladia_check_account_concurrency_li')
                else:
                    # Healthy run that died later (network blip) — retry the full ladder.
                    self._stt_skip_providers.pop(speaker_id, None)
                # Self-heal: STT/VAD died mid-meeting with no participant event to
                # trigger reconciliation. Once this task is done, update_assistants
                # recycles it and recreates the pipeline.
                async def _restart_soon() -> None:
                    await asyncio.sleep(1.0)
                    await self.update_assistants(job_ctx)
                self._spawn_bg(_restart_soon())


def log_resolved_inference_config() -> None:
    """Record only enumerated provider and validated revision metadata."""
    operational_event("inference_config", agent_module="transcription_codeswitch_agent",
                      provider=_stt_provider(),
                      build_ref=os.getenv("AGENT_BUILD_REF") or os.getenv("GIT_COMMIT"))


def prewarm(proc: JobProcess) -> None:
    """Preload Silero VAD into the process-wide cache before room jobs arrive."""
    try:
        agent = TranscriptionOnlyAgent()
        vad = agent._load_shared_vad()
        userdata = getattr(proc, "userdata", None)
        if isinstance(userdata, dict):
            userdata["vad"] = vad
        logger.info("🔥 Worker process prewarmed Silero VAD")
    except Exception as e:  # noqa: BLE001
        logger.warning('worker_prewarm_vad_failed_will_load_lazily', extra={"error_type": type(e).__name__})


async def main(ctx: JobContext):
    operational_event("session_started", agent_module="transcription_codeswitch_agent")
    agent = TranscriptionOnlyAgent()
    await agent.entrypoint(ctx)


if __name__ == "__main__":
    from dotenv import load_dotenv
    load_dotenv()
    operational_event("worker_started", agent_module="transcription_codeswitch_agent",
                      build_ref=os.getenv("AGENT_BUILD_REF") or os.getenv("GIT_COMMIT"))
    log_resolved_inference_config()
    if os.getenv("LALIA_LOG_PRIVACY_PROBE") == "1":
        from privacy_probe import emit_controlled_probe
        emit_controlled_probe()

    agent_name = os.getenv('AGENT_NAME', 'translation-cloud-deepgram-codeswitch')
    idle_raw = os.getenv('AGENT_NUM_IDLE_PROCESSES', '').strip()
    extra_worker_kwargs = {}
    if idle_raw.isdigit():
        extra_worker_kwargs['num_idle_processes'] = int(idle_raw)
    load_thresh_raw = os.getenv('AGENT_LOAD_THRESHOLD', '').strip().lower()
    if load_thresh_raw == 'inf':
        extra_worker_kwargs['load_threshold'] = float('inf')
    elif load_thresh_raw:
        try:
            extra_worker_kwargs['load_threshold'] = float(load_thresh_raw)
        except ValueError:
            pass
    worker_opts = WorkerOptions(
        entrypoint_fnc=main,
        prewarm_fnc=prewarm,
        api_key=os.getenv('LIVEKIT_API_KEY'),
        api_secret=os.getenv('LIVEKIT_API_SECRET'),
        ws_url=os.getenv('LIVEKIT_URL', 'wss://production-uiycx4ku.livekit.cloud'),
        agent_name=agent_name,
        **extra_worker_kwargs,
    )

    if len(sys.argv) == 1 or (len(sys.argv) > 1 and sys.argv[1] in ['dev', 'start']):
        cli.run_app(worker_opts)
    else:
        logger.error('unknown_command')
        sys.exit(1)
