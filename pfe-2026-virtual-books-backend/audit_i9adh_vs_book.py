import sys, io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')
import psycopg2, os
from dotenv import load_dotenv
from docx import Document

load_dotenv()

# ── DB connection ──────────────────────────────────────────────
conn = psycopg2.connect(
    host=os.getenv('DB_HOST', 'localhost'),
    port=os.getenv('DB_PORT', '5432'),
    user=os.getenv('DB_USERNAME', 'postgres'),
    password=os.getenv('DB_PASSWORD', ''),
    database=os.getenv('DB_NAME', 'ma_base')
)
cur = conn.cursor()
BOOK_ID = 83

# ── What's in DB ───────────────────────────────────────────────
cur.execute("""
    SELECT u.id, u.title, u."orderIndex",
           l.id as lid, l.title as ltitle, l."orderIndex" as lorder
    FROM units u
    LEFT JOIN lessons l ON l."unitId" = u.id
    WHERE u."bookId" = %s
    ORDER BY u."orderIndex", l."orderIndex"
""", (BOOK_ID,))
rows = cur.fetchall()

db_units = {}
for r in rows:
    uid, utitle, uorder, lid, ltitle, lorder = r
    if uid not in db_units:
        db_units[uid] = {'title': utitle, 'order': uorder, 'lessons': []}
    if lid:
        db_units[uid]['lessons'].append({'id': lid, 'title': ltitle, 'order': lorder})

print("=" * 60)
print("DB CURRENT STATE")
print("=" * 60)
for uid, u in sorted(db_units.items(), key=lambda x: x[1]['order']):
    print(f"\n  Unit {u['order']}: {u['title']} (ID={uid}) — {len(u['lessons'])} lessons")
    for l in u['lessons']:
        print(f"    {l['order']}. {l['title']}")

# ── What's in the BOOK (expected structure) ────────────────────
# Based on the docx content analysis
print("\n" + "=" * 60)
print("EXPECTED STRUCTURE (from book)")
print("=" * 60)

expected = {
    1: {
        'title': 'التنقل',
        'lessons': [
            'حاجة الإنسان والحيوان إلى التنقل',
            'التنقل في البر',
            'التنقل في الماء',
            'التنقل في الجو',
            'أقيم مكتسباتي (التنقل)',
        ]
    },
    2: {
        'title': 'التغذية',
        'lessons': [
            'مصادر الأغذية: مصدر نباتي ومصدر حيواني',
            'تنوع الأغذية بالنسبة إلى الإنسان',
            'تصنيف الحيوانات حسب تنوع الغذاء',
            'حاجة النبات إلى الغذاء',
            'أقيم مكتسباتي (التغذية)',
        ]
    },
    3: {
        'title': 'التكاثر',
        'lessons': [
            'التكاثر عند النبات',
            'التكاثر عند الحيوانات البيوضة',
            'التكاثر عند الحيوانات الولودة',
            'أقيم مكتسباتي (التكاثر)',
        ]
    },
    4: {
        'title': 'التنفس',
        'lessons': [
            'التنفس عند الإنسان',
            'التنفس عند الحيوانات',
            'التنفس عند النبات',
        ]
    },
    5: {
        'title': 'الوقاية من الأمراض',
        'lessons': [
            'الأمراض المعدية وطرق الوقاية',
            'التلقيح والوقاية من الأمراض',
            'النظافة الشخصية والوقاية',
            'أقيم مكتسباتي (الوقاية من الأمراض)',
        ]
    },
    6: {
        'title': 'حماية المحيط',
        'lessons': [
            'تلوث المحيط وأسبابه',
            'طرق حماية المحيط',
        ]
    },
    7: {
        'title': 'الزمن',
        'lessons': [
            'الأحداث الدورية والأحداث غير الدورية',
            'تقدير فترة زمنية باعتماد ظاهرة دورية مألوفة',
            'النواس',
            'الساعة الرملية',
            'الساعة المائية',
            'الساعة ذات العقارب',
            'الساعات ذات الخانات',
            'أقيم مكتسباتي (الزمن)',
        ]
    },
    8: {
        'title': 'الطاقة',
        'lessons': [
            'التأثير الظاهر للقوة',
            'سقوط الأجسام',
            'شروط حصول عمل',
            'العمل',
            'مفهوم الطاقة',
            'أنواع الطاقة',
            'أقيم مكتسباتي (الطاقة)',
        ]
    },
    9: {
        'title': 'المادة',
        'lessons': [
            'حالات المادة في الطبيعة',
            'التبخر والغليان',
            'الإسالة',
            'الانصهار والتجمد',
        ]
    },
}

for order, u in expected.items():
    print(f"\n  Unit {order}: {u['title']} — {len(u['lessons'])} lessons")
    for i, l in enumerate(u['lessons'], 1):
        print(f"    {i}. {l}")

# ── Compare ────────────────────────────────────────────────────
print("\n" + "=" * 60)
print("COMPARISON")
print("=" * 60)

# Build lookup: unit title -> db unit
db_by_title = {u['title']: {'id': uid, **u} for uid, u in db_units.items()}

for order, exp_unit in expected.items():
    utitle = exp_unit['title']
    db_unit = db_by_title.get(utitle)
    if not db_unit:
        print(f"\n❌ MISSING UNIT: {utitle}")
        continue
    db_lessons = [l['title'] for l in db_unit['lessons']]
    exp_lessons = exp_unit['lessons']
    missing = [l for l in exp_lessons if l not in db_lessons]
    extra = [l for l in db_lessons if l not in exp_lessons]
    if not missing and not extra and len(db_lessons) == len(exp_lessons):
        print(f"\n✅ Unit {order} '{utitle}': OK ({len(db_lessons)} lessons)")
    else:
        print(f"\n⚠️  Unit {order} '{utitle}':")
        if missing:
            for m in missing:
                print(f"    ➕ MISSING lesson: {m}")
        if extra:
            for e in extra:
                print(f"    ❓ EXTRA lesson in DB: {e}")
        if len(db_lessons) != len(exp_lessons):
            print(f"    Count: DB={len(db_lessons)} vs Expected={len(exp_lessons)}")

conn.close()
