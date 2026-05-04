import psycopg2, os, sys, io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')
from dotenv import load_dotenv
load_dotenv()

conn = psycopg2.connect(
    host=os.getenv('DB_HOST','localhost'), port=os.getenv('DB_PORT','5432'),
    user=os.getenv('DB_USERNAME','postgres'), password=os.getenv('DB_PASSWORD',''),
    database=os.getenv('DB_NAME','ma_base')
)
cur = conn.cursor()

# ── All books ──────────────────────────────────────────────────
cur.execute("SELECT id, slug, title, grade FROM books ORDER BY grade, slug")
books = cur.fetchall()

print("=" * 70)
print(f"TOTAL BOOKS: {len(books)}")
print("=" * 70)

total_issues = 0

for book in books:
    book_id, slug, title, grade = book

    # units
    cur.execute('SELECT id, title, "orderIndex" FROM units WHERE "bookId"=%s ORDER BY "orderIndex"', (book_id,))
    units = cur.fetchall()

    # lessons per unit
    cur.execute("""
        SELECT l.id, l.title, u.title as unit_title, COUNT(cb.id) as blocks
        FROM lessons l
        JOIN units u ON l."unitId" = u.id
        LEFT JOIN content_blocks cb ON cb."lessonId" = l.id
        WHERE u."bookId" = %s
        GROUP BY l.id, l.title, u.title, u."orderIndex", l."orderIndex"
        ORDER BY u."orderIndex", l."orderIndex"
    """, (book_id,))
    lessons = cur.fetchall()

    total_lessons = len(lessons)
    lessons_no_content = [l for l in lessons if l[3] == 0]
    total_blocks = sum(l[3] for l in lessons)

    status = "✅" if len(lessons_no_content) == 0 and total_lessons > 0 else "❌"
    if total_lessons == 0:
        status = "⚠️  NO LESSONS"

    print(f"\n{status} [{grade}ème] {slug} — {title}")
    print(f"     Units: {len(units)} | Lessons: {total_lessons} | Blocks: {total_blocks}")

    if lessons_no_content:
        total_issues += len(lessons_no_content)
        print(f"     ❌ {len(lessons_no_content)} lessons with NO content blocks:")
        for l in lessons_no_content:
            print(f"        - [{l[2]}] lesson {l[0]}: {l[1][:50]}")

    if total_lessons == 0:
        total_issues += 1
        print(f"     ⚠️  No lessons seeded at all!")

print("\n" + "=" * 70)
if total_issues == 0:
    print("✅ ALL BOOKS ARE COMPLETE — No issues found!")
else:
    print(f"❌ ISSUES FOUND: {total_issues} lessons missing content blocks")
print("=" * 70)

conn.close()
