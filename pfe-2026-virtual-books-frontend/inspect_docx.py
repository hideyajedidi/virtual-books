import docx

doc = docx.Document(r"C:\Users\AYA SAOUDI\OneDrive\Bureau\PFE - Copie\Virtual_Book\les livres version finale\MATH 2EME.docx")

with open('inspect_output.txt', 'w', encoding='utf-8') as f:
    f.write(f"Total paragraphs: {len(doc.paragraphs)}\n")
    f.write("Printing first 50 paragraphs with their styles:\n")
    for i, p in enumerate(doc.paragraphs[:50]):
        text = p.text.strip()
        has_image = any("graphicData" in element.xml for element in p._element.xpath('.//a:graphic'))
        f.write(f"[{i}] {p.style.name} | Has Image: {has_image} | Length: {len(text)} | Text: {text}\n")
