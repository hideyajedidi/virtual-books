import psycopg2, os, sys, io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')
from dotenv import load_dotenv
load_dotenv()
conn = psycopg2.connect(host=os.getenv('DB_HOST','localhost'), port=os.getenv('DB_PORT','5432'), user=os.getenv('DB_USERNAME','postgres'), password=os.getenv('DB_PASSWORD',''), database=os.getenv('DB_NAME','ma_base'))
cur = conn.cursor()
cur.execute("SELECT column_name, data_type, is_nullable FROM information_schema.columns WHERE table_name='lessons' ORDER BY ordinal_position")
for r in cur.fetchall():
    print(r)
cur.execute("SELECT * FROM lessons WHERE \"unitId\"=599 LIMIT 1")
print('\nSample:', cur.fetchone())
conn.close()
