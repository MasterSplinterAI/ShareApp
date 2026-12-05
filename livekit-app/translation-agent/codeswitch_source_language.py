"""Helpers for Deepgram code-switch source-language routing."""

from __future__ import annotations

import re
from typing import Any, Iterable

_NON_LANGUAGE_CODES = frozenset({"multi", "auto", "und", "unknown"})

_CYRILLIC_LANGS = ("ru", "uk", "bg", "sr", "be", "mk", "kk")
_NON_LATIN_LANGS = frozenset(
    {*_CYRILLIC_LANGS, "ja", "zh", "ko", "ar", "he", "el", "hi", "th"}
)

_RE_CYRILLIC = re.compile(r"[\u0400-\u04FF]")
_RE_HIRAGANA_KATAKANA = re.compile(r"[\u3040-\u30FF]")
_RE_HANGUL = re.compile(r"[\uAC00-\uD7AF\u1100-\u11FF]")
_RE_CJK = re.compile(r"[\u4E00-\u9FFF]")
_RE_ARABIC = re.compile(r"[\u0600-\u06FF]")
_RE_HEBREW = re.compile(r"[\u0590-\u05FF]")
_RE_GREEK = re.compile(r"[\u0370-\u03FF]")
_RE_DEVANAGARI = re.compile(r"[\u0900-\u097F]")
_RE_THAI = re.compile(r"[\u0E00-\u0E7F]")
_RE_LATIN_WORD = re.compile(r"\b[a-zA-Z]{2,}\b")
_RE_LATIN_TOKEN = re.compile(r"[a-zA-Z\u00C0-\u024F']+")
_RE_SENTENCE_SPLIT = re.compile(r"[.!?。！？]+")
_RE_NON_LATIN_CHAR = re.compile(
    r"[\u0370-\u06FF\u0900-\u097F\u0E00-\u0E7F\u1100-\u11FF\u3040-\u30FF\u4E00-\u9FFF\uAC00-\uD7AF]"
)

# Latin-script language lexicons (explicitly excluding cross-language false
# cognates such as no, me, a, en, de, se, es, son, sin, pan, par, come, die,
# was, in, on, so, do, an, am).
_LATIN_STRONG_WORDS: dict[str, frozenset[str]] = {
    "en": frozenset({
        "about", "actually", "anything", "are", "ask", "ate", "back", "because",
        "been", "can't", "coming", "could", "didn't", "doesn't", "doing", "don't",
        "english", "everything", "from", "getting", "going", "good", "great",
        "had", "has", "have", "having", "hello", "here", "hold", "how", "i'll",
        "i'm", "i've", "it's", "just", "keep", "know", "let's", "like", "look",
        "looking", "lunch", "make", "maybe", "mean", "mine", "need", "nothing",
        "now", "please", "really", "right", "said", "say", "saying", "see",
        "should", "something", "sorry", "spanish", "speak", "speaking", "switch",
        "talk", "talking", "tell", "thank", "thanks", "that", "that's", "the",
        "their", "them", "there", "there's", "they", "they're", "think", "this",
        "time", "today", "told", "trying", "wait", "want", "we're", "we've",
        "well", "were", "what", "what's", "when", "where", "which", "who",
        "why", "will", "with", "won't", "work", "working", "would", "yeah",
        "yes", "you", "you're", "you've", "your", "yours",
    }),
    "es": frozenset({
        "ahora", "alguien", "allí", "alli", "amigo", "amiga", "antes", "aquí",
        "aqui", "ayer", "bano", "baño", "buena", "buenas", "bueno", "buenos",
        "cada", "cierto", "claro", "conmigo", "contigo", "cosa", "cosas",
        "crees", "creo", "cuando", "cuándo", "desde", "despues", "después",
        "dias", "días", "dice", "dices", "digo", "dime", "dinero", "disculpa",
        "donde", "dónde", "ellas", "ellos", "entonces", "entre", "espanol",
        "español", "estamos", "estan", "están", "estas", "estás", "estoy",
        "habla", "hablamos", "hablar", "hablas", "hablo", "hace", "hacer",
        "haces", "hacia", "hago", "hasta", "hola", "hoy", "ingles", "inglés",
        "luego", "manana", "mañana", "mejor", "menos", "mira", "mire", "misma",
        "mismo", "mucha", "muchas", "mucho", "muchos", "muy", "nada", "necesita",
        "necesitas", "necesito", "noches", "nosotros", "nueva", "nuevo", "nunca",
        "oiga", "oye", "peor", "perdon", "perdón", "perdóname", "pero",
        "podemos", "porque", "porqué", "puede", "puedes", "puedo", "quien",
        "quién", "quiere", "quieres", "quiero", "sabe", "saber", "sabes",
        "señor", "senor", "señora", "señorita", "siempre", "sobre", "tambien",
        "también", "tardes", "tenemos", "tengo", "tiempo", "tiene", "tienen",
        "tienes", "trabajo", "usted", "ustedes", "vamos", "vas", "verdad",
        "viene", "voy", "gracias",
    }),
    "fr": frozenset({
        "allez", "alors", "anglais", "aujourd'hui", "aussi", "avec", "avoir",
        "beaucoup", "besoin", "bonjour", "bonsoir", "c'est", "chez", "chose",
        "combien", "comment", "comprenez", "comprends", "d'accord", "dans",
        "demain", "donc", "déjà", "désolé", "désolée", "encore", "espagnol",
        "excusez", "faire", "fait", "français", "hier", "j'ai", "jamais",
        "leurs", "maintenant", "mais", "merci", "mon", "n'est", "notre", "nous",
        "oui", "pardon", "parle", "parler", "peut", "pour", "pourquoi",
        "pouvons", "pouvez", "qu'est", "quand", "quel", "quelle", "quelque",
        "rien", "sais", "salut", "savez", "sommes", "sont", "suis", "ton",
        "toujours", "tous", "tout", "toute", "toutes", "très", "veux", "votre",
        "voulez", "vous", "êtes", "être",
    }),
    "pt": frozenset({
        "acho", "agora", "alguém", "amanhã", "aqui", "banheiro", "boa", "bom",
        "com", "comigo", "contigo", "desculpa", "entao", "entendi", "entendo",
        "então", "espanhol", "fala", "falamos", "falar", "falo", "faz", "fazer",
        "faço", "hoje", "ingles", "inglês", "isso", "isto", "muito", "muita",
        "muitas", "muitos", "nao", "não", "ninguém", "noite", "nunca",
        "obrigada", "obrigado", "ola", "olá", "onde", "ontem", "pela", "pelo",
        "pode", "podemos", "porque", "portugues", "português", "posso",
        "precisa", "preciso", "quando", "quanta", "quanto", "quer", "queremos",
        "quero", "sabe", "sabemos", "sei", "sempre", "tambem", "também",
        "tarde", "temos", "tenho", "tudo", "voce", "você", "vocês",
    }),
    "de": frozenset({
        "abend", "aber", "alles", "auch", "bitte", "brauche", "brauchen",
        "danke", "dass", "deutsch", "dir", "dort", "englisch", "entschuldigung",
        "etwas", "geht", "genau", "glaube", "gut", "guten", "habe", "haben",
        "hallo", "hat", "heute", "hier", "ich", "ihnen", "immer", "ist",
        "jetzt", "kann", "kein", "keine", "keinen", "können", "mache",
        "machen", "macht", "morgen", "muss", "möchte", "natürlich", "nicht",
        "nichts", "noch", "nur", "oder", "schon", "schön", "sehr", "seid",
        "sind", "spanisch", "spreche", "sprechen", "spricht", "und", "verstehe",
        "verstehen", "vielleicht", "wann", "war", "warum", "weil", "weiss",
        "weiß", "wenn", "wer", "werden", "wie", "will", "wird", "wirklich",
        "wo",
    }),
    "it": frozenset({
        "adesso", "allora", "anche", "ancora", "arrivederci", "bagno", "bene",
        "bisogno", "buonasera", "buongiorno", "capisce", "capisci", "capisco",
        "capito", "certo", "chi", "ciao", "cosa", "davvero", "domani", "dove",
        "faccio", "fare", "fatto", "grazie", "ieri", "inglese", "italiano",
        "magari", "mai", "mille", "molte", "molti", "molto", "niente", "nulla",
        "oggi", "ora", "parla", "parlare", "parli", "parlo", "perche",
        "perché", "però", "possiamo", "posso", "prego", "puoi", "può",
        "qualcosa", "quante", "quanti", "quanto", "quella", "quello", "questa",
        "queste", "questi", "questo", "quindi", "scusa", "scusi", "sempre",
        "siamo", "siete", "solo", "sono", "spagnolo", "stai", "stanno",
        "stiamo", "tutta", "tutte", "tutti", "tutto", "voglio", "vuoi", "vuole",
    }),
}

_LATIN_LIGHT_WORDS: dict[str, frozenset[str]] = {
    "en": frozenset({
        "all", "also", "and", "be", "but", "can", "did", "down", "for", "get",
        "go", "got", "her", "his", "if", "into", "is", "it", "more", "much",
        "my", "not", "one", "only", "our", "out", "over", "second", "she",
        "some", "than", "then", "to", "two", "up", "very", "we",
    }),
    "es": frozenset({
        "del", "el", "ella", "esa", "ese", "eso", "esta", "esto", "está",
        "hay", "las", "les", "los", "nos", "por", "qué", "sí", "tú", "ya",
        "yo", "él",
    }),
    "fr": frozenset({
        "aux", "bien", "ce", "ces", "cette", "des", "du", "elle", "elles",
        "est", "et", "eux", "ici", "il", "ils", "je", "le", "lui", "là",
        "moi", "ont", "pas", "plus", "toi",
    }),
    "pt": frozenset({
        "bem", "das", "dos", "ela", "elas", "ele", "eles", "estamos", "estou",
        "está", "eu", "isso", "mas", "meu", "minha", "nosso", "nossa", "num",
        "numa", "nós", "sim", "sua", "seu",
    }),
    "de": frozenset({
        "auf", "aus", "bei", "das", "dein", "deine", "dem", "den", "der",
        "des", "du", "ein", "eine", "einem", "einen", "einer", "er", "für",
        "ihr", "mein", "meine", "mit", "nach", "sie", "unser", "unsere",
        "unter", "von", "wir", "zu", "zum", "zur", "über",
    }),
    "it": frozenset({
        "abbiamo", "che", "con", "degli", "del", "della", "delle", "fra", "gli",
        "ha", "hai", "hanno", "ho", "il", "io", "lei", "lo", "loro", "lui",
        "ma", "nel", "nella", "noi", "per", "sul", "sulla", "sì", "tra", "tu",
        "voi", "è",
    }),
}

_LATIN_CHAR_WEIGHTS: dict[str, tuple[tuple[str, int], ...]] = {
    "es": (("¿", 3), ("¡", 3), ("ñ", 2), ("á", 1), ("é", 1), ("í", 1), ("ó", 1), ("ú", 1), ("ü", 1)),
    "pt": (("ã", 3), ("õ", 3), ("ç", 1)),
    "fr": (("œ", 3), ("ç", 1), ("è", 1), ("ê", 1), ("à", 1), ("ù", 1), ("î", 1), ("ô", 1), ("û", 1)),
    "de": (("ß", 3), ("ä", 2), ("ö", 2), ("ü", 2)),
    "it": (("ì", 1), ("ò", 1), ("ù", 1)),
}


def normalize_language_code(lang: str | None) -> str:
    if not lang:
        return ""
    return str(lang).split("-")[0].lower()


def _language_code_value(lang: Any) -> str:
    if lang is None:
        return ""
    if hasattr(lang, "language"):
        code = normalize_language_code(str(lang.language))
    elif isinstance(lang, dict):
        code = normalize_language_code(str(lang.get("language") or ""))
    else:
        code = normalize_language_code(str(lang))
    if code in _NON_LANGUAGE_CODES:
        return ""
    return code


def speech_data_detected_language(speech_data: Any) -> str:
    """Extract the detected language from a LiveKit SpeechData alternative.

    Deepgram `language="multi"` and xAI (with the language query omitted) put
    the detected BCP-47 code on `SpeechData.language`. Deepgram also leaves
    the placeholder `"multi"` when it has not tagged the alternative yet.
    If the utterance language is missing, the last word that carries its own
    `language` is used so a mid-utterance switch still routes.
    """
    code = _language_code_value(getattr(speech_data, "language", None))
    if code:
        return code
    words = getattr(speech_data, "words", None) or []
    for word in reversed(list(words)):
        if isinstance(word, dict):
            word_lang = word.get("language")
        else:
            word_lang = getattr(word, "language", None)
        code = _language_code_value(word_lang)
        if code:
            return code
    return ""


def infer_script_language(
    text: str | None,
    configured_lang: str = "en",
    room_langs: Iterable[str] = (),
) -> str:
    """Infer spoken language from the Unicode script of the trailing words in `text`.

    In mid-utterance code-switching (e.g. a speaker starts in English and switches
    to Russian within the same turn), Deepgram's utterance-level `languages[0]`
    stays `'en'` because the turn began in English, and on interim events Deepgram
    sends `'multi'`. Inspecting the trailing words catches script switches (Latin ↔
    Cyrillic/CJK/Arabic/etc.) immediately on the first interim or final chunk.
    """
    cleaned = (text or "").strip()
    if not cleaned:
        return ""

    words = cleaned.split()
    tail = " ".join(words[-6:]) if len(words) > 6 else cleaned

    candidates = [normalize_language_code(configured_lang)] + [
        normalize_language_code(c) for c in (room_langs or ())
    ]
    candidates = [c for c in candidates if c]

    if len(_RE_CYRILLIC.findall(tail)) >= 2:
        for c in candidates:
            if c in _CYRILLIC_LANGS:
                return c
        return "ru"

    if len(_RE_HIRAGANA_KATAKANA.findall(tail)) >= 1:
        return "ja"

    if len(_RE_HANGUL.findall(tail)) >= 1:
        return "ko"

    if len(_RE_CJK.findall(tail)) >= 1:
        if "ja" in candidates and "zh" not in candidates:
            return "ja"
        return "zh"

    if len(_RE_ARABIC.findall(tail)) >= 2:
        return "ar"

    if len(_RE_HEBREW.findall(tail)) >= 2:
        return "he"

    if len(_RE_GREEK.findall(tail)) >= 2:
        return "el"

    if len(_RE_DEVANAGARI.findall(tail)) >= 2:
        return "hi"

    if len(_RE_THAI.findall(tail)) >= 2:
        return "th"

    # If the trailing words are purely Latin (and none are non-Latin), while the
    # speaker's profile or current room includes a non-Latin language, resolve to
    # the Latin room language (defaulting to 'en').
    if not _RE_NON_LATIN_CHAR.search(tail):
        latin_words = _RE_LATIN_WORD.findall(tail)
        if len(latin_words) >= 2:
            if any(c in _NON_LATIN_LANGS for c in candidates):
                for c in candidates:
                    if c and c not in _NON_LATIN_LANGS:
                        return c
                return "en"
            return infer_latin_language(tail, candidates)

    return ""


def is_non_latin_language(lang: str | None) -> bool:
    """True when `lang` is a non-Latin-script language code."""
    return normalize_language_code(lang) in _NON_LATIN_LANGS


def _score_latin_segment(segment: str, candidate_set: frozenset[str]) -> str:
    cleaned = (segment or "").strip()
    if not cleaned:
        return ""
    lowered = cleaned.lower()
    scores: dict[str, int] = {lang: 0 for lang in _LATIN_STRONG_WORDS}

    for lang, weights in _LATIN_CHAR_WEIGHTS.items():
        for ch, weight in weights:
            count = lowered.count(ch)
            if count:
                scores[lang] += count * weight

    for raw_tok in _RE_LATIN_TOKEN.findall(lowered):
        tok = raw_tok.strip("'")
        if not tok:
            continue
        for lang, strong_words in _LATIN_STRONG_WORDS.items():
            if tok in strong_words:
                scores[lang] += 2
            elif tok in _LATIN_LIGHT_WORDS[lang]:
                scores[lang] += 1

    if candidate_set:
        for lang in candidate_set:
            if lang in scores and scores[lang] >= 2:
                scores[lang] += 1

    ranked = sorted(scores.items(), key=lambda item: item[1], reverse=True)
    best_lang, best_score = ranked[0]
    runner_up_score = ranked[1][1] if len(ranked) > 1 else 0
    if best_score >= 3 and best_score >= runner_up_score + 2:
        return best_lang
    return ""


def infer_latin_language(
    text: str | None,
    candidates: Iterable[str] = (),
) -> str:
    """Detect Latin-script language (en/es/fr/pt/de/it) from orthography and lexicon.

    Evaluates the trailing 8-word window first so mid-utterance code-switches
    resolve to the active trailing language, falling back to the full text when
    the trailing window is inconclusive.
    """
    cleaned = (text or "").strip()
    if not cleaned:
        return ""
    candidate_set = frozenset(
        norm for norm in (normalize_language_code(c) for c in (candidates or ())) if norm
    )
    words = cleaned.split()
    tail = " ".join(words[-8:]) if len(words) > 8 else cleaned
    tail_lang = _score_latin_segment(tail, candidate_set)
    if tail_lang:
        return tail_lang
    if len(words) > 8:
        return _score_latin_segment(cleaned, candidate_set)
    return ""


def resolve_detected_language(
    speech_data: Any,
    text: str = "",
    configured_lang: str = "en",
    room_langs: Iterable[str] = (),
) -> str:
    """Combine STT language tags with script and Latin-language detection on `text`.

    - Non-Latin script evidence (e.g. Cyrillic characters in `text`) always wins over
      a conflicting Latin tag (`'en'`) from STT.
    - Strong Latin-script lexical/orthographic evidence (e.g. Spanish `¿`, `ñ`,
      `dónde`, `estás`) overrides sticky `'en'`/`'es'` STT tags on streaming sockets.
    - When text evidence is inconclusive or a non-listed Latin language (e.g. Polish)
      is spoken, the STT `SpeechData.language` tag is preserved.
    """
    dg_lang = speech_data_detected_language(speech_data)
    candidates = [normalize_language_code(configured_lang)] + [
        normalize_language_code(c) for c in (room_langs or ())
    ]
    candidates = [c for c in candidates if c]
    script_lang = infer_script_language(text, configured_lang, room_langs)

    if script_lang in _NON_LATIN_LANGS:
        # Never let STT mis-tag Cyrillic/CJK/Arabic text as 'en'
        return script_lang

    latin_lang = infer_latin_language(text, candidates)
    if latin_lang:
        return latin_lang

    if dg_lang:
        # If STT says a non-Latin language (e.g. 'ru') but the trailing words are
        # purely Latin ('How are you guys?'), prefer the trailing script language.
        if dg_lang in _NON_LATIN_LANGS and script_lang and script_lang not in _NON_LATIN_LANGS:
            return script_lang
        return dg_lang

    return script_lang


def text_has_mixed_scripts(text: str | None) -> bool:
    """True when a single utterance mixes Latin words and non-Latin script (e.g. English + Russian)."""
    if not text:
        return False
    has_latin = len(_RE_LATIN_WORD.findall(text)) >= 2
    has_non_latin = len(_RE_NON_LATIN_CHAR.findall(text)) >= 3
    return has_latin and has_non_latin


def text_has_mixed_languages(
    text: str | None,
    room_langs: Iterable[str] = (),
) -> bool:
    """True when a single utterance mixes two languages (cross-script or Latin-script)."""
    if text_has_mixed_scripts(text):
        return True
    cleaned = (text or "").strip()
    if not cleaned:
        return False
    candidate_set = frozenset(
        norm for norm in (normalize_language_code(c) for c in (room_langs or ())) if norm
    )
    detected_langs: set[str] = set()
    for seg in _RE_SENTENCE_SPLIT.split(cleaned):
        seg = seg.strip()
        if not seg:
            continue
        lang = _score_latin_segment(seg, candidate_set)
        if lang:
            detected_langs.add(lang)
    if len(detected_langs) > 1:
        return True

    words = cleaned.split()
    if len(words) >= 6:
        mid = len(words) // 2
        first_lang = _score_latin_segment(" ".join(words[:mid]), candidate_set)
        second_lang = _score_latin_segment(" ".join(words[mid:]), candidate_set)
        if first_lang and second_lang and first_lang != second_lang:
            return True
    return False


def effective_source_language(
    configured_lang: str,
    detected_lang: str,
    current_effective: str,
    *,
    min_detected_len: int = 2,
) -> str:
    """Choose caption/translation source language for one utterance.

    Uses detected STT language when it differs from the participant profile
    (code-switch). Snaps back to configured language when detection matches
    profile or is empty/unreliable — avoids spurious flips on noise.
    """
    configured = normalize_language_code(configured_lang or "en") or "en"
    detected = normalize_language_code(detected_lang)
    current = normalize_language_code(current_effective) or configured

    if not detected or len(detected) < min_detected_len or detected in _NON_LANGUAGE_CODES:
        return current

    if detected != configured:
        return detected

    return configured


def next_source_flip(
    current_effective: str,
    detected_lang: str,
    pending_lang: str,
    pending_count: int,
    *,
    is_final: bool = True,
    word_count: int = 0,
    required: int = 2,
) -> tuple[str, str, int, bool]:
    """Decide whether the effective source language should flip.

    - Any `is_final=True` detection from Deepgram flips immediately (`required=1`)
      so single-sentence code-switches are never dropped.
    - An `is_final=False` (interim) detection with `word_count >= 3` (or non-Latin
      script with `word_count >= 2`) also flips immediately so live STT + live
      translation appear in real time while the speaker is still talking.
    - Very short 1–2 word interims require `required` (default 2) consecutive
      agreeing detections to avoid flipping on a 1-word filler or cough.
    """
    current = normalize_language_code(current_effective) or "en"
    detected = normalize_language_code(detected_lang)
    pending = normalize_language_code(pending_lang)

    if not detected or len(detected) < 2 or detected in _NON_LANGUAGE_CODES:
        return current, pending, pending_count, False
    if detected == current:
        return current, "", 0, False

    min_words_for_instant_interim = 2 if detected in _NON_LATIN_LANGS else 3
    if is_final or word_count >= min_words_for_instant_interim:
        return detected, "", 0, True

    count = pending_count + 1 if detected == pending else 1
    if count >= max(1, required):
        return detected, "", 0, True
    return current, detected, count, False


def lane_is_same_language(
    effective_source: str,
    target_lang: str,
    *,
    turn_is_multilingual: bool = False,
) -> bool:
    """True when listener target matches the effective spoken source language.

    When `turn_is_multilingual` is True (the speaker has code-switched mid-turn,
    e.g. spoke English then Russian in the same bubble), NO lane is treated as
    same-language so every listener receives a clean, single-language translation
    of the mixed utterance in their chosen language.
    """
    if turn_is_multilingual:
        return False
    src = normalize_language_code(effective_source)
    tgt = normalize_language_code(target_lang)
    if not src or not tgt:
        return False
    return src == tgt
