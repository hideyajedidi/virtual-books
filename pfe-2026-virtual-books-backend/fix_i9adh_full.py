import psycopg2, os
from dotenv import load_dotenv
load_dotenv()

conn = psycopg2.connect(
    host=os.getenv('DB_HOST', 'localhost'),
    port=os.getenv('DB_PORT', '5432'),
    user=os.getenv('DB_USERNAME', 'postgres'),
    password=os.getenv('DB_PASSWORD', ''),
    database=os.getenv('DB_NAME', 'ma_base')
)
cur = conn.cursor()
BOOK_ID = 83

# Correct order: (orderIndex, title, expected_lesson_count)
correct_units = [
    (1, 'التنقل',              5),
    (2, 'التغذية',             5),
    (3, 'التكاثر',             4),
    (4, 'التنفس',              3),
    (5, 'الوقاية من الأمراض',  4),
    (6, 'حماية المحيط',        2),
    (7, 'الزمن',               8),
    (8, 'الطاقة',              7),
    (9, 'المادة',              4),
]

# Get existing units
cur.execute('SELECT id, title, "orderIndex" FROM units WHERE "bookId"=%s ORDER BY "orderIndex"', (BOOK_ID,))
existing = cur.fetchall()
print('=== Existing units ===')
for r in existing:
    print(f'  ID={r[0]} order={r[2]} title={r[1]}')

existing_titles = {r[1]: r[0] for r in existing}  # title -> id

print('\n=== Applying fixes ===')
for order, title, _ in correct_units:
    if title in existing_titles:
        uid = existing_titles[title]
        cur.execute('UPDATE units SET "orderIndex"=%s WHERE id=%s', (order, uid))
        print(f'✅ Updated orderIndex={order} for "{title}" (ID={uid})')
    else:
        # Insert missing unit with required unitId slug
        slug = f'iqadh3-u{order}'
        cur.execute(
            'INSERT INTO units ("unitId", "bookId", title, "orderIndex", emoji, color, bg) VALUES (%s, %s, %s, %s, %s, %s, %s) RETURNING id',
            (slug, BOOK_ID, title, order, '📖', '#059669', '#ECFDF5')
        )
        new_id = cur.fetchone()[0]
        print(f'➕ Inserted "{title}" orderIndex={order} slug={slug} (new ID={new_id})')

conn.commit()

# Final verification
cur.execute('SELECT id, title, "orderIndex" FROM units WHERE "bookId"=%s ORDER BY "orderIndex"', (BOOK_ID,))
print('\n=== Final state ===')
for r in cur.fetchall():
    print(f'  {r[2]}. {r[1]} (ID={r[0]})')

conn.close()
