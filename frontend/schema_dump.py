import sqlite3
con = sqlite3.connect('../backend/data/ogla.db')
cur = con.execute("SELECT name, sql FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'")
rows = cur.fetchall()
con.close()
for name, sql in rows:
    print(f'-- Table: {name}\n{sql}\n')
