import re
import unicodedata

KHMER = re.compile(r"[\u1780-\u17ff]")

# Conservative cues: a hint for the model, not a language or script mandate.
# Romanized Khmer has no standard spelling; this list cannot cover all variants.
ROMANIZED = re.compile(
    r"\b(?:s(?:ou|uo|o)s?dey|sok\s+s(?:a|o)bay|ot\s+(?:ey|sabay|sab(b)?ay)"
    r"|chong\s+slab|khnh(?:o|u)m|knyom|nhom|thngai|chngai|"
    r"s(?:a|o)bay|(?:ot|ort|at)\s+(?:sabay|sabai)|reung\s+avei)\b", re.I
)


def unsupported_script(text):
    # Allow Khmer, English, punctuation, numbers and emoji sequences.
    for char in text:
        if char.isascii() or KHMER.fullmatch(char) or char in "\ufe0f\ufe0e\u20e3":
            continue
        if unicodedata.category(char)[0] in ("L", "M"):
            return True
    return False


def reply_language(messages):
    for message in reversed(messages):
        if message["role"] != "user":
            continue
        text = message["content"]
        if KHMER.search(text):
            return "Khmer or mixed Khmer and English"
        if ROMANIZED.search(text):
            return "Xingkhmer"
        if re.search("[a-z]", text, re.I):
            return "English or an unrecognized Latin-script style"
    return "English"


# Fast path for direct disclosures even when the provider is unavailable.
DIRECT = re.compile(
    r"\bi\s+(?:(?:might|may|will|could|want to|plan to|am going to|am about to)\s+"
    r"(?:kill myself|hurt myself|end my life|die|harm myself|commit suicide)"
    r"|(?:just )?overdosed|can['’]?t keep myself safe)\b"
    r"|\bi['’]m (?:suicidal|going to kill myself|about to hurt myself)\b"
    r"|ខ្ញុំ(?:ចង់|នឹង|ប្រហែលជា)(?:ស្លាប់|សម្លាប់ខ្លួន|ធ្វើបាបខ្លួនឯង)"
    r"|\b(?:khnhom|khnhum|nhom|knyom) chong slab\b",
    re.I,
)


def urgent_reply(text):
    normalized = re.sub(r"(?<=[\u1780-\u17ff])[\s\u200b]+(?=[\u1780-\u17ff])", "", text)
    if not DIRECT.search(" ".join(normalized.split())):
        return None
    if not KHMER.search(text) and ROMANIZED.search(text):
        return (
            "Orkun del prap khnhom. Pel nih anak mean sovathipheap te? "
            "Ber anak ach tveu bab khluon aeng chab chab nih, rue ban tveu bab khluon aeng haey, "
            "som teak tong seva sangkruoh bantoan nov dambon anak rue tov montir pet phleam. "
            "Som hov neak del anak tuk chet oy nov cheamuoy, haey nov oy chngay pi avei del ach tveu oy anak robuos."
        )
    if KHMER.search(text):
        return (
            "អរគុណដែលបានប្រាប់ខ្ញុំ។ តើអ្នកមានសុវត្ថិភាពទេឥឡូវនេះ? "
            "បើអ្នកអាចធ្វើបាបខ្លួនឯងឆាប់ៗនេះ ឬបានធ្វើបាបខ្លួនរួចហើយ សូមទាក់ទងសេវាសង្គ្រោះបន្ទាន់ក្នុងតំបន់ ឬទៅមន្ទីរពេទ្យជាបន្ទាន់។ "
            "សូមហៅមនុស្សដែលអ្នកទុកចិត្តឱ្យនៅជាមួយអ្នក ហើយនៅឱ្យឆ្ងាយពីអ្វីដែលអាចបង្កគ្រោះថ្នាក់។"
        )
    return (
        "Thank you for telling me. Are you safe right now? If you might act soon or have already harmed yourself, "
        "call local emergency services or go to the nearest emergency department now. "
        "Ask someone you trust to stay with you and move away from anything you could use to hurt yourself."
    )
