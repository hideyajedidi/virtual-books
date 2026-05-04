import sys, io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')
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

# ── Get unit IDs ───────────────────────────────────────────────
cur.execute('SELECT id, title, "orderIndex" FROM units WHERE "bookId"=%s ORDER BY "orderIndex"', (BOOK_ID,))
units = {r[1]: r[0] for r in cur.fetchall()}  # title -> id

def get_unit_id(title):
    return units.get(title)

# ── Step 1: Rename lessons with tashkeel to clean names ────────
renames = [
    # unit_title, old_title (with tashkeel), new_title (clean)
    ('التنقل', 'حَاجَةُ الْإِنْسَانِ وَالْحَيَوَانِ إِلَى التَّنَقُّلِ', 'حاجة الإنسان والحيوان إلى التنقل'),
    ('التنقل', 'التَّنَقُّلُ فِي الْبَرِّ', 'التنقل في البر'),
    ('التنقل', 'التَّنَقُّلُ فِي الْمَاءِ', 'التنقل في الماء'),
    ('التنقل', 'التَّنَقُّلُ فِي الْجَوِّ', 'التنقل في الجو'),
    ('التغذية', 'مَصَادِرُ الْأَغْذِيَةِ: مَصْدَرٌ نَبَاتِيٌّ وَمَصْدَرٌ حَيَوَانِيٌّ', 'مصادر الأغذية: مصدر نباتي ومصدر حيواني'),
    ('التغذية', 'تَنَوُّعُ الْأَغْذِيَةِ بِالنِّسْبَةِ إِلَى الْإِنْسَانِ', 'تنوع الأغذية بالنسبة إلى الإنسان'),
    ('التغذية', 'تَصْنِيفُ الْحَيَوَانَاتِ حَسَبَ تَنَوُّعِ الْغِذَاءِ', 'تصنيف الحيوانات حسب تنوع الغذاء'),
    ('التغذية', 'حَاجَةُ النَّبَاتِ إِلَى الْغِذَاءِ', 'حاجة النبات إلى الغذاء'),
    ('التكاثر', 'التَّكَاثُرُ عِنْدَ النَّبَاتِ', 'التكاثر عند النبات'),
    ('التكاثر', 'التَّكَاثُرُ عِنْدَ الْحَيَوَانَاتِ الْبَيُوضَةِ', 'التكاثر عند الحيوانات البيوضة'),
    ('التكاثر', 'التَّكَاثُرُ عِنْدَ الْحَيَوَانَاتِ الْوَلُودَةِ', 'التكاثر عند الحيوانات الولودة'),
    ('الزمن', 'الْأَحْدَاثُ الدَّوْرِيَّةُ وَالْأَحْدَاثُ غَيْرُ الدَّوْرِيَّةِ', 'الأحداث الدورية والأحداث غير الدورية'),
    ('الزمن', 'تَقْدِيرُ فَتْرَةٍ زَمَنِيَّةٍ بِاعْتِمَادِ ظَاهِرَةٍ دَوْرِيَّةٍ', 'تقدير فترة زمنية باعتماد ظاهرة دورية مألوفة'),
    ('الزمن', 'النَّوَّاسُ', 'النواس'),
    ('الزمن', 'السَّاعَةُ الرَّمْلِيَّةُ', 'الساعة الرملية'),
    ('الزمن', 'السَّاعَةُ الْمَائِيَّةُ', 'الساعة المائية'),
    ('الزمن', 'السَّاعَةُ ذَاتُ الْعَقَارِبِ', 'الساعة ذات العقارب'),
    ('الزمن', 'السَّاعَاتُ ذَاتُ الْخَانَاتِ', 'الساعات ذات الخانات'),
    ('الزمن', 'أُقَيِّمُ مُكْتَسَبَاتِي (الزَّمَنُ)', 'أقيم مكتسباتي (الزمن)'),
    ('المادة', 'الِانْصِهَارُ وَالتَّجَمُّدُ', 'الانصهار والتجمد'),
]

print("=== Step 1: Renaming lessons (remove tashkeel) ===")
for unit_title, old_name, new_name in renames:
    uid = get_unit_id(unit_title)
    if not uid:
        print(f'  ❌ Unit not found: {unit_title}')
        continue
    cur.execute('UPDATE lessons SET title=%s WHERE "unitId"=%s AND title=%s', (new_name, uid, old_name))
    if cur.rowcount > 0:
        print(f'  ✅ Renamed in [{unit_title}]: "{old_name[:30]}..." -> "{new_name}"')
    else:
        print(f'  ⚠️  Not found in [{unit_title}]: "{old_name[:40]}"')

# ── Step 2: Add missing lessons ────────────────────────────────
# Get current max orderIndex per unit
def get_max_order(uid):
    cur.execute('SELECT COALESCE(MAX("orderIndex"), -1) FROM lessons WHERE "unitId"=%s', (uid,))
    return cur.fetchone()[0]

def lesson_exists(uid, title):
    cur.execute('SELECT id FROM lessons WHERE "unitId"=%s AND title=%s', (uid, title))
    return cur.fetchone() is not None

def add_lesson(uid, title, order):
    # Get unit orderIndex to build slug
    cur.execute('SELECT "orderIndex" FROM units WHERE id=%s', (uid,))
    u_order = cur.fetchone()[0]
    slug = f'iqadh3-u{u_order}-l{order + 1}'
    cur.execute(
        'INSERT INTO lessons ("lessonId", "unitId", title, "orderIndex") VALUES (%s, %s, %s, %s) RETURNING id',
        (slug, uid, title, order)
    )
    return cur.fetchone()[0]

missing_lessons = {
    'التنقل':              ['أقيم مكتسباتي (التنقل)'],
    'التغذية':             ['أقيم مكتسباتي (التغذية)'],
    'التكاثر':             ['أقيم مكتسباتي (التكاثر)'],
    'التنفس':              ['التنفس عند الإنسان', 'التنفس عند الحيوانات', 'التنفس عند النبات'],
    'الوقاية من الأمراض': ['الأمراض المعدية وطرق الوقاية', 'التلقيح والوقاية من الأمراض', 'النظافة الشخصية والوقاية', 'أقيم مكتسباتي (الوقاية من الأمراض)'],
    'حماية المحيط':        ['تلوث المحيط وأسبابه', 'طرق حماية المحيط'],
    'الطاقة':              ['أقيم مكتسباتي (الطاقة)'],
}

print("\n=== Step 2: Adding missing lessons ===")
for unit_title, lessons in missing_lessons.items():
    uid = get_unit_id(unit_title)
    if not uid:
        print(f'  ❌ Unit not found: {unit_title}')
        continue
    for lesson_title in lessons:
        if lesson_exists(uid, lesson_title):
            print(f'  ⏭️  Already exists in [{unit_title}]: {lesson_title}')
        else:
            order = get_max_order(uid) + 1
            new_id = add_lesson(uid, lesson_title, order)
            print(f'  ➕ Added to [{unit_title}]: "{lesson_title}" (order={order}, ID={new_id})')

conn.commit()

# ── Final verification ─────────────────────────────────────────
print("\n=== Final state ===")
cur.execute("""
    SELECT u.title, u."orderIndex", l.title, l."orderIndex"
    FROM units u
    LEFT JOIN lessons l ON l."unitId" = u.id
    WHERE u."bookId" = %s
    ORDER BY u."orderIndex", l."orderIndex"
""", (BOOK_ID,))
rows = cur.fetchall()
current_unit = None
for r in rows:
    if r[0] != current_unit:
        current_unit = r[0]
        print(f"\n  Unit {r[1]}: {r[0]}")
    if r[2]:
        print(f"    {r[3]}. {r[2]}")

conn.close()
