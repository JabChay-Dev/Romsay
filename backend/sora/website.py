"""Reviewed public Romsay facts. Update alongside the homepage and directory."""

import re

from .conversation import reply_language
from .scope import redirect

SITE_GUIDE = """
When someone asks for help or how to contact a professional, respond to
their feelings and briefly mention Find Professional Support. The app adds
the link. Never write URLs or Markdown links. The directory is not emergency care.
Find Professional Support opens the Cambodia directory. Search by name or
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
"""

# Short, unambiguous FAQs also work without a model call. Longer, personal
# questions go through the regular support flow with the guide above.
FAQ = [
    (
        r"(?:how (?:can|do)|where can) i find (?:professional support|a (?:therapist|counsell?or))(?: in cambodia)?|(?:តើ)?ខ្ញុំអាចស្វែងរកជំនួយពីអ្នកជំនាញ(?:នៅឯណា|ដោយរបៀបណា)",
        "support",
        "You can open Find Professional Support to look for a person to talk to. Search by name or service, choose a language and location, and use the contact details to ask about availability.",
        "អ្នកអាចបើកបញ្ជី Find Professional Support ដើម្បីស្វែងរកអ្នកដែលអាចពិភាក្សាជាមួយអ្នកបាន។ ស្វែងរកតាមឈ្មោះ ឬសេវាកម្ម ជ្រើសរើសភាសា និងទីតាំង រួចប្រើព័ត៌មានទំនាក់ទំនងដើម្បីសួរអំពីពេលទំនេរ។",
    ),
]


def site_answer(messages):
    text = messages[-1]["content"].strip().rstrip("?!។. ").replace("’", "'")
    if re.fullmatch(
        r"what (?:is romsay|can i do here)|(?:តើ)?រំសាយមានមុខងារអ្វីខ្លះ", text, re.I
    ):
        return {"reply": redirect(messages)}
    for pattern, page, en, kh in FAQ:
        if re.fullmatch(pattern, text, re.I):
            return dict(reply=kh if reply_language(messages).startswith("Khmer") else en, page=page)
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
