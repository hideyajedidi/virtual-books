import sys, io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')
from docx import Document

fpath = r"C:\Users\AYA SAOUDI\OneDrive\Bureau\PFE - Copie\Virtual_Book\les livres version finale\تاب علم الأحياء - 3EME.docx"
doc = Document(fpath)

for para in doc.paragraphs:
    text = para.text.strip()
    style = para.style.name if para.style else ''
    if text:
        print(f"[{style}] {text}")
