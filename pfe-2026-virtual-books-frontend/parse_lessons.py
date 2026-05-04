import docx
import json
import re
import os

doc = docx.Document(r"C:\Users\AYA SAOUDI\OneDrive\Bureau\PFE - Copie\Virtual_Book\les livres version finale\MATH 2EME.docx")

# sections we care about
KEYWORDS = ["احضر", "اكتشف", "اتدرب", "وظف", "قيم", "حساب ذهني", "حساب_ذهني"]
def is_keyword(text):
    import re
    t = re.sub(r'[\u064B-\u0652]', '', text)
    t = t.strip().replace('أ', 'ا').replace('إ', 'ا').replace('ة', 'ه').replace('آ', 'ا')
    for k in KEYWORDS:
        if t == k.replace('أ','ا').replace('_',' '):
            return k
    return None

lessons = []
current_lesson = None
current_section = None

for p in doc.paragraphs:
    text = p.text.strip()
    if not text: continue
    if text.lower().startswith('page ') or text.startswith('الصفحه'): continue

    # Check if this text is a lesson title (usually starting with something that isn't a keyword but might be bold or specific style, or we just count "احضر" as lesson starter)
    key = is_keyword(text)
    
    if key == "احضر":
        # New lesson!
        current_lesson = {
            "title": "",
            "sections": {k: "" for k in KEYWORDS}
        }
        lessons.append(current_lesson)
        current_section = key
        current_lesson["sections"][key] = text
    elif key:
        if not current_lesson:
            current_lesson = {
                "title": "",
                "sections": {k: "" for k in KEYWORDS}
            }
            lessons.append(current_lesson)
        current_section = key
        current_lesson["sections"][key] = text
    else:
        if current_section and current_lesson:
            current_lesson["sections"][current_section] += "\n" + text
        elif current_lesson:
            current_lesson["title"] += " " + text

with open("inspect_lessons.json", "w", encoding="utf-8") as f:
    json.dump(lessons, f, ensure_ascii=False, indent=2)

print(f"Found {len(lessons)} lessons.")
