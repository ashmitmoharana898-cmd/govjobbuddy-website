import sqlite3
import json
import os
import shutil

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DB_PATH = os.path.join(BASE_DIR, "backend", "govjobbuddy.db")
BACKUP_DIR = os.path.join(BASE_DIR, "backups")
BACKUP_PATH = os.path.join(BACKUP_DIR, "govjobbuddy_pre_migration.db")

print("=" * 60)
print("STEP 1: DETAILED DATABASE INSPECTION")
print("=" * 60)

con = sqlite3.connect(DB_PATH)
con.row_factory = sqlite3.Row
cur = con.cursor()

# Integrity check
cur.execute("PRAGMA integrity_check;")
integrity = cur.fetchone()[0]
print(f"Source Database Integrity Check: {integrity}")

# List tables and row counts
cur.execute("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name;")
tables = [r[0] for r in cur.fetchall()]
print(f"\nTables present ({len(tables)}): {tables}")

schema_summary = {}

for t in tables:
    cur.execute(f"PRAGMA table_info({t});")
    cols = cur.fetchall()
    cur.execute(f"SELECT count(*) FROM {t};")
    count = cur.fetchone()[0]
    
    cur.execute(f"PRAGMA foreign_key_list({t});")
    fks = cur.fetchall()
    
    cur.execute(f"PRAGMA index_list({t});")
    indexes = cur.fetchall()

    schema_summary[t] = {
        "count": count,
        "columns": [dict(c) for c in cols],
        "foreign_keys": [dict(f) for f in fks],
        "indexes": [dict(i) for i in indexes]
    }
    
    print(f"\nTABLE: {t} | Rows: {count}")
    for c in cols:
        pk_marker = " [PK]" if c["pk"] else ""
        notnull_marker = " NOT NULL" if c["notnull"] else ""
        print(f"  - {c['name']} ({c['type']}){notnull_marker}{pk_marker}")
    if fks:
        print("  Foreign Keys:")
        for f in fks:
            print(f"    -> references {f['table']}({f['to']}) on update {f['on_update']} on delete {f['on_delete']}")

print("\n" + "=" * 60)
print("STEP 2: SAFE BACKUP OF SQLITE DATABASE")
print("=" * 60)

os.makedirs(BACKUP_DIR, exist_ok=True)

# Use SQLite native backup API for atomic 100% consistent backup
backup_con = sqlite3.connect(BACKUP_PATH)
with backup_con:
    con.backup(backup_con)
backup_con.close()

# Verify backup integrity
v_con = sqlite3.connect(BACKUP_PATH)
v_cur = v_con.cursor()
v_cur.execute("PRAGMA integrity_check;")
backup_integrity = v_cur.fetchone()[0]

backup_counts = {}
for t in tables:
    v_cur.execute(f"SELECT count(*) FROM {t};")
    backup_counts[t] = v_cur.fetchone()[0]

v_con.close()
con.close()

print(f"Backup created at: {BACKUP_PATH}")
print(f"Backup file size: {os.path.getsize(BACKUP_PATH)} bytes")
print(f"Backup Integrity Check: {backup_integrity}")
print("Backup row counts match:")
for t in tables:
    source_cnt = schema_summary[t]["count"]
    b_cnt = backup_counts[t]
    status = "OK" if source_cnt == b_cnt else "MISMATCH!"
    print(f"  - {t}: source={source_cnt}, backup={b_cnt} [{status}]")

print("\n" + "=" * 60)
print("INSPECTION & BACKUP COMPLETE")
print("=" * 60)
