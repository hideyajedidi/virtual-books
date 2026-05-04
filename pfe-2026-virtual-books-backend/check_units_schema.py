import psycopg2, os
from dotenv import load_dotenv
load_dotenv()
conn = psycopg2.connect(host=os.getenv('DB_HOST','localhost'), port=os.getenv('DB_PORT','5432'), user=os.getenv('DB_USERNAME','postgres'), password=os.getenv('DB_PASSWORD',''), database=os.getenv('DB_NAME','ma_base'))
cur = conn.cursor()
cur.execute("SELECT column_name, data_type, is_nullable, column_default FROM information_schema.columns WHERE table_name='units' ORDER BY ordinal_position")
for r in cur.fetchall():
    print(r)
# Also show one existing unit row
cur.execute("SELECT * FROM units WHERE id=599")
print('\nSample row:', cur.fetchone())
conn.close()
