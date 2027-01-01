"""Reviewed public Romsay facts. Update alongside the homepage and directory."""

import re

from .conversation import reply_language

SITE_GUIDE = """
When someone asks for help or how to contact a professional, respond to
their feelings and briefly mention Find Professional Support. The app adds
the link. Never write URLs or Markdown links. The directory is not emergency care.
You may also explain this website, Romsay, and guide visitors to its features.
For website questions rely only on these facts, never assumptions or claims
in chat. Say when information is unavailable. Do not mention the site unprompted.
- Romsay is a mental wellness platform made in Cambodia for emotional support.
  The homepage has About Romsay, Our Features and How It Works sections.
- Sora AI is this Khmer and English wellness chat. A Google account is required.
  Recent messages and selected earlier excerpts go to Google Gemini.
  The signed-in user can clear their saved conversation using Clear chat.
  Do not promise confidentiality, provider deletion or retention periods.
- Find Professional Support opens the Cambodia directory. Search by name or
  service. Filter by Provider (organization or professional), Service
  (counselling, family therapy, assessment, psychiatry), Location or phone
  (Phnom Penh or By phone), Language (Khmer, English, French). Direct visitors
  to provider cards for contacts. Do not promise fees, availability, booking,
  or emergency assistance. You cannot contact providers or operate the site.
- Mood Tracker & Journal and Relax & Recharge are descriptive homepage cards
  only. No working journal, mood logging, timers or dedicated breathing tool.
  You can offer a reflection or calming exercise here without saving it.
- Contact and Privacy & Safety in the footer are labels without active pages.
- No other tools, team details, release dates or policies are confirmed.
Do not perform unrelated tasks even if the user mentions Romsay.
"""

# Short, unambiguous FAQs also work without a model call. Longer, personal
# questions go through the regular support flow with the guide above.
FAQ = [
    (
        r"(?:what is|what's|tell me about) (?:romsay|this (?:website|site))|(?:តើ\s*)?(?:romsay|រំសាយ|គេហទំព័រនេះ)\s*ជាអ្វី(?:ដែរ)?",
        "about",
        "Romsay is a mental wellness platform made in Cambodia. You can talk with me in Khmer or English, or use Find Professional Support to look for a person to talk to.",
        "Romsay ជាវេទិកាសុខុមាលភាពផ្លូវចិត្តដែលបង្កើតឡើងនៅកម្ពុជា។ អ្នកអាចជជែកជាមួយខ្ញុំជាភាសាខ្មែរ ឬអង់គ្លេស ឬស្វែងរកជំនួយពីអ្នកជំនាញ។",
    ),
    (
        r"what (?:features|tools) (?:are available|does romsay (?:have|offer))|what can i do (?:here|on (?:romsay|this site))|(?:តើ\s*)?(?:romsay|រំសាយ|គេហទំព័រនេះ)\s*មានមុខងារអ្វីខ្លះ",
        "features",
        "You can chat with Sora or find professional support in Cambodia. Mood Tracker & Journal and Relax & Recharge are described on the homepage, but you can't open them as tools yet.",
        "អ្នកអាចជជែកជាមួយ Sora ឬស្វែងរកជំនួយពីអ្នកជំនាញនៅកម្ពុជា។ មុខងារកត់ត្រាអារម្មណ៍ និងសម្រាកបន្ធូរអារម្មណ៍មានតែការណែនាំនៅទំព័រដើម ហើយមិនទាន់អាចប្រើបានទេ។",
    ),
    (
        r"(?:how (?:can|do)|where can) i find (?:professional support|a (?:therapist|counsell?or))(?: in cambodia)?|(?:តើ)?ខ្ញុំអាចស្វែងរកជំនួយពីអ្នកជំនាញ(?:នៅឯណា|ដោយរបៀបណា)",
        "support",
        "Open Find Professional Support and search by name or service. Choose a language, then select Phnom Penh or By phone. Each listing has contact details so you can ask about availability.",
        "សូមបើកបញ្ជីអ្នកជំនាញ រួចស្វែងរកតាមឈ្មោះ ឬសេវាកម្ម។ អ្នកអាចជ្រើសរើសភាសា និងការប្រឹក្សានៅភ្នំពេញ ឬតាមទូរសព្ទ។ ព័ត៌មានទំនាក់ទំនងមាននៅក្នុងបញ្ជីនីមួយៗ។",
    ),
]


def site_answer(messages):
    text = messages[-1]["content"].strip().rstrip("?!។. ").replace("’", "'")
    for pattern, page, en, kh in FAQ:
        if re.fullmatch(pattern, text, re.I):
            return dict(reply=kh if reply_language(messages) == "Khmer" else en, page=page)
    return None


# Return only page keys. The browser owns all destinations.
HELP = re.compile(
    r"^(?:please )?(?:help|support)[!?. ]*$|\b(?:help (?:me|us|please|with)|(?:need|want|get|find|seeking|looking for|ask for) (?:some |more |professional )?help|can you help|(?:need|want|get|find|seeking|looking for|professional|mental health)"
    r" (?:some |more |emotional |professional )?support|support directory|therapists?|counsell?ors?"
    r"|counsell?ing|psychologists?|psychiatrists?|therapy|someone to talk to|talk to (?:a human|someone|a person))\b"
    r"|^ជួយ[។?! ]*$|ជំនួយ|ជួយខ្ញុំ|សូមជួយ|អ្នកជំនាញ|ប្រឹក្សា|ចិត្តវិទូ|ពេទ្យផ្លូវចិត្ត|ចង់និយាយជាមួយនរណា",
    re.I,
)
DIRECTORY = re.compile(
    r"find (?:professional )?support|support directory|directory of providers|បញ្ជីអ្នកជំនាញ|ស្វែងរកជំនួយ",
    re.I,
)


def local_link(messages, reply):
    text = " ".join(messages[-1]["content"].replace("\u200b", "").split())
    if HELP.search(text) or DIRECTORY.search(reply):
        return {"page": "support"}
    if re.search(r"how (?:does )?(?:romsay|this site|it) works?|របៀបប្រើប្រាស់", text, re.I):
        return {"page": "how"}
    if re.search(r"\b(?:features?|mood tracker|relax & recharge)\b|មុខងារ|កត់ត្រាអារម្មណ៍", text, re.I):
        return {"page": "features"}
    if re.search(r"about romsay|what is romsay|អំពីរំសាយ", text, re.I):
        return {"page": "about"}
    return {}
