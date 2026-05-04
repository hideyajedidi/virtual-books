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
cur.execute("""
    SELECT u.title as unit, l.id, l.title, COUNT(cb.id) as blocks
    FROM lessons l
    JOIN units u ON l."unitId" = u.id
    LEFT JOIN content_blocks cb ON cb."lessonId" = l.id
    WHERE u."bookId" = 83
    GROUP BY u.title, u."orderIndex", l.id, l.title, l."orderIndex"
    ORDER BY u."orderIndex", l."orderIndex"
""")
rows = cur.fetchall()
current_unit = None
for r in rows:
    if r[0] != current_unit:
        current_unit = r[0]
        print(f"\n  [{r[0]}]")
    status = '✅' if r[3] > 0 else '❌ NO CONTENT'
    print(f"    lesson {r[1]}: {r[2][:45]} -> {r[3]} blocks {status}")
conn.close()
