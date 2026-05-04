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

# Mapping: old name (with tashkeel) -> correct name
updates = {
    'التَّنَقُّلُ':        'التنقل',
    'التَّغْذِيَةُ':       'التغذية',
    'التَّكَاثُرُ وَالنُّمُوُّ': 'التكاثر',
    'الزَّمَنُ':           'الزمن',
    'الطاقة':              'الطاقة',   # already clean
    'المادة':              'المادة',   # already clean
}

# Get book id
cur.execute("SELECT id FROM books WHERE slug='hseb-i9adh-3'")
book = cur.fetchone()
if not book:
    print('❌ hseb-i9adh-3 not found!')
    conn.close()
    exit()

book_id = book[0]
print(f'✅ Book ID: {book_id}\n')

for old_name, new_name in updates.items():
    if old_name == new_name:
        print(f'⏭️  Skipping (already correct): {new_name}')
        continue
    cur.execute(
        'UPDATE units SET title=%s WHERE "bookId"=%s AND title=%s',
        (new_name, book_id, old_name)
    )
    if cur.rowcount > 0:
        print(f'✅ Updated: "{old_name}" -> "{new_name}"')
    else:
        print(f'⚠️  Not found: "{old_name}"')

conn.commit()

# Verify
cur.execute("""
    SELECT title, "orderIndex" FROM units
    WHERE "bookId"=%s ORDER BY "orderIndex"
""", (book_id,))
print('\n📋 Units after update:')
for r in cur.fetchall():
    print(f'  {r[1]}. {r[0]}')

conn.close()
