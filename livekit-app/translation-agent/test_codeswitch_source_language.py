"""Tests for codeswitch_source_language helpers."""

from codeswitch_source_language import (
    effective_source_language,
    infer_latin_language,
    infer_script_language,
    lane_is_same_language,
    next_source_flip,
    normalize_language_code,
    resolve_detected_language,
    speech_data_detected_language,
    text_has_mixed_languages,
    text_has_mixed_scripts,
)


class _FakeLang:
    def __init__(self, code: str):
        self.language = code


class TestNormalizeLanguageCode:
    def test_strips_region(self):
        assert normalize_language_code("en-US") == "en"

    def test_empty(self):
        assert normalize_language_code("") == ""
        assert normalize_language_code(None) == ""


class TestSpeechDataDetectedLanguage:
    def test_string_language(self):
        assert speech_data_detected_language(type("SD", (), {"language": "es"})()) == "es"

    def test_nested_language_object(self):
        assert speech_data_detected_language(type("SD", (), {"language": _FakeLang("es-MX")})()) == "es"

    def test_missing_language(self):
        assert speech_data_detected_language(object()) == ""

    def test_ignores_deepgram_multi_placeholder(self):
        # Deepgram sets SpeechData.language='multi' when alt['languages'] is absent
        assert speech_data_detected_language(type("SD", (), {"language": "multi"})()) == ""
        assert speech_data_detected_language(type("SD", (), {"language": "auto"})()) == ""
        assert speech_data_detected_language(type("SD", (), {"language": "und"})()) == ""

    def test_uses_last_word_language_when_utterance_language_is_missing(self):
        speech = type(
            "SD",
            (),
            {
                "language": "",
                "words": (
                    {"text": "hola", "language": "es"},
                    {"text": "hello", "language": "en"},
                ),
            },
        )()
        assert speech_data_detected_language(speech) == "en"


class TestEffectiveSourceLanguage:
    def test_defaults_to_configured(self):
        assert effective_source_language("en", "", "en") == "en"

    def test_switches_on_detected_codeswitch(self):
        assert effective_source_language("en", "es", "en") == "es"

    def test_keeps_detected_until_profile_language_returns(self):
        assert effective_source_language("en", "en", "es") == "en"

    def test_ignores_too_short_detection(self):
        assert effective_source_language("en", "e", "en") == "en"

    def test_does_not_flip_on_empty_detection_mid_codeswitch(self):
        assert effective_source_language("en", "", "es") == "es"


class TestNextSourceFlip:
    """Real-time code-switch detection without 1-word noise flips."""

    def test_final_detection_flips_immediately(self):
        assert next_source_flip("es", "en", "", 0, is_final=True, word_count=2) == (
            "en",
            "",
            0,
            True,
        )

    def test_interim_with_three_words_flips_immediately_for_live_translation(self):
        assert next_source_flip("es", "en", "", 0, is_final=False, word_count=3) == (
            "en",
            "",
            0,
            True,
        )

    def test_short_interim_needs_two_agreeing_detections(self):
        assert next_source_flip("en", "es", "", 0, is_final=False, word_count=1) == (
            "en",
            "es",
            1,
            False,
        )
        assert next_source_flip("en", "es", "es", 1, is_final=False, word_count=2) == (
            "es",
            "",
            0,
            True,
        )

    def test_disagreeing_short_interim_restarts_count(self):
        assert next_source_flip("en", "fr", "es", 1, is_final=False, word_count=1) == (
            "en",
            "fr",
            1,
            False,
        )

    def test_detection_matching_current_clears_pending(self):
        assert next_source_flip("es", "es", "fr", 1, is_final=False, word_count=2) == (
            "es",
            "",
            0,
            False,
        )

    def test_empty_detection_keeps_state(self):
        assert next_source_flip("en", "", "es", 1, is_final=False, word_count=4) == (
            "en",
            "es",
            1,
            False,
        )

    def test_flip_back_to_profile_language(self):
        assert next_source_flip("es", "en", "en", 1, is_final=False, word_count=2) == (
            "en",
            "",
            0,
            True,
        )


class TestLaneIsSameLanguage:
    def test_match(self):
        assert lane_is_same_language("es", "es-ES") is True

    def test_mismatch(self):
        assert lane_is_same_language("es", "en") is False

    def test_multilingual_turn_forces_translation_for_all_lanes(self):
        assert lane_is_same_language("en", "en", turn_is_multilingual=True) is False
        assert lane_is_same_language("ru", "ru", turn_is_multilingual=True) is False


class TestScriptAndMixedTurnDetection:
    def test_cyrillic_tail_after_english_prefix_resolves_to_russian(self):
        mixed = (
            "I'm growing it out till next Halloween and the one after "
            "Я хочу попробовать отрастить натуральный цвет волос"
        )
        sd = type("SD", (), {"language": "en"})()
        assert infer_script_language(mixed, "ru", ["en", "ru"]) == "ru"
        assert resolve_detected_language(sd, mixed, "ru", ["en", "ru"]) == "ru"

    def test_pure_cyrillic_never_overridden_by_bogus_english_tag(self):
        ru_text = "красить Краска течет, это нужно красить каждые три недели."
        sd = type("SD", (), {"language": "en"})()
        assert resolve_detected_language(sd, ru_text, "ru", ["en", "ru"]) == "ru"

    def test_english_tail_after_russian_resolves_to_english(self):
        en_tail = "Привет как дела Hold on let me turn the camera on"
        sd = type("SD", (), {"language": "multi"})()
        assert resolve_detected_language(sd, en_tail, "ru", ["en", "ru"]) == "en"

    def test_text_has_mixed_scripts_detects_english_plus_russian(self):
        mixed = "Hi. Sorry. Oh, I'm Да, да, перевод был точный."
        assert text_has_mixed_scripts(mixed) is True
        assert text_has_mixed_scripts("Just speaking English right now.") is False
        assert text_has_mixed_scripts("Только по-русски без английского.") is False


class TestLatinLanguageDetection:
    def test_spanish_call_phrases_override_sticky_english_tag(self):
        sd_en = type("SD", (), {"language": "en"})()
        phrases = [
            "¿Dónde está el baño?",
            "Donde esta el bano?",
            "Hola, ¿cómo está?",
            "Hola, ¿cómo estás? Muy bien. Muchas gracias, señor. Buenos días.",
            "So, hola, ¿cómo estás? Muy bien, Kenny.",
            "Muy bien, ¿y tú?",
        ]
        for phrase in phrases:
            assert resolve_detected_language(sd_en, phrase, "es", ["en", "es"]) == "es"
            assert resolve_detected_language(sd_en, phrase, "en", ["en", "es"]) == "es"

    def test_clear_english_overrides_sticky_spanish_tag(self):
        sd_es = type("SD", (), {"language": "es"})()
        for phrase in (
            "I'm going to switch mine to Spanish. Keep yours in English.",
            "Okay, hold on a second.",
        ):
            assert resolve_detected_language(sd_es, phrase, "es", ["en", "es"]) == "en"
            assert resolve_detected_language(sd_es, phrase, "en", ["en", "es"]) == "en"

    def test_english_with_spanish_loanword_stays_english(self):
        sd_en = type("SD", (), {"language": "en"})()
        text = "I ate a jalapeño at lunch today"
        assert infer_latin_language(text, ["en", "es"]) == "en"
        assert resolve_detected_language(sd_en, text, "en", ["en", "es"]) == "en"

    def test_short_ambiguous_filler_preserves_stt_tag(self):
        for filler in ("Okay.", "Hi"):
            assert infer_latin_language(filler, ["en", "es"]) == ""
            sd_en = type("SD", (), {"language": "en"})()
            sd_es = type("SD", (), {"language": "es"})()
            assert resolve_detected_language(sd_en, filler, "es", ["en", "es"]) == "en"
            assert resolve_detected_language(sd_es, filler, "es", ["en", "es"]) == "es"

    def test_other_latin_languages_override_bogus_english_tag(self):
        sd_en = type("SD", (), {"language": "en"})()
        assert resolve_detected_language(
            sd_en, "Bonjour, comment allez-vous ? Très bien, merci beaucoup.", "fr", ["en", "fr"]
        ) == "fr"
        assert resolve_detected_language(
            sd_en, "Olá, tudo bem? Não sei onde fica o banheiro, obrigado.", "pt", ["en", "pt"]
        ) == "pt"
        assert resolve_detected_language(
            sd_en, "Guten Tag, wie geht es Ihnen? Danke schön, ich verstehe nicht.", "de", ["en", "de"]
        ) == "de"
        assert resolve_detected_language(
            sd_en, "Ciao, molto bene, grazie mille. Dove posso parlare italiano?", "it", ["en", "it"]
        ) == "it"

    def test_unlisted_latin_language_preserves_stt_tag(self):
        sd_pl = type("SD", (), {"language": "pl"})()
        assert resolve_detected_language(
            sd_pl, "Dzień dobry, jak się masz? Dziękuję bardzo.", "pl", ["en", "pl"]
        ) == "pl"

    def test_text_has_mixed_languages(self):
        mixed = "Hola, ¿cómo está? ¿Dónde está el baño? So there's something I'm going through."
        assert text_has_mixed_languages(mixed, ["en", "es"]) is True
        assert text_has_mixed_languages("I'm going to switch mine to Spanish.", ["en", "es"]) is False
        assert text_has_mixed_languages("Hola, ¿cómo estás? Muy bien, gracias.", ["en", "es"]) is False

    def test_infer_script_language_does_not_blindly_return_en_in_all_latin_room(self):
        # Ambiguous Latin text in an all-Latin room should NOT blindly return candidates[0] ('en')
        assert infer_script_language("Okay Kenny", "en", ["en", "es"]) == ""
        assert infer_script_language("Okay Kenny", "es", ["en", "es"]) == ""
        # Non-Latin room still resolves Latin tail to the room's Latin language
        assert infer_script_language("Hold on let me check", "ru", ["en", "ru"]) == "en"

