# -*- coding: utf-8 -*-
"""
Clean All Fake Data from Database
Removes sample/fake data from all tables, keeping only real data
"""

import sys
import io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

import sqlite3
from pathlib import Path

def clean_all_fake_data():
    """Remove all fake data, keep only real courses"""
    db_path = Path('acadpath.db')
    
    if not db_path.exists():
        print(f"❌ Database not found: {db_path}")
        return 1
    
    try:
        conn = sqlite3.connect(str(db_path))
        cursor = conn.cursor()
        
        print("\n" + "="*60)
        print("🧹 CLEANING ALL FAKE DATA")
        print("="*60 + "\n")
        
        tables_to_clean = [
            'competitions',
            'user_competitions', 
            'threads',
            'notifications',
            'projects',
            'goals',
            'mentors',
            'mentor_sessions'
        ]
        
        for table in tables_to_clean:
            # Check if table exists
            cursor.execute(f"SELECT name FROM sqlite_master WHERE type='table' AND name='{table}'")
            if cursor.fetchone():
                cursor.execute(f"SELECT COUNT(*) FROM {table}")
                count = cursor.fetchone()[0]
                
                if count > 0:
                    cursor.execute(f"DELETE FROM {table}")
                    print(f"✅ Cleaned {table}: removed {count} rows")
                else:
                    print(f"⚪ {table}: already empty")
            else:
                print(f"⚠️  {table}: table not found")
        
        # Keep courses as they are real now (28 real free courses)
        print(f"\n📚 Keeping courses table (contains 28 real free courses)")
        
        conn.commit()
        
        # Verify
        print("\n📊 Final Data Count:")
        all_tables = [
            'users', 'courses', 'competitions', 'goals', 'enrolled_courses',
            'user_competitions', 'mentors', 'threads', 'notifications', 
            'projects', 'mentor_sessions'
        ]
        
        for table in all_tables:
            cursor.execute(f"SELECT name FROM sqlite_master WHERE type='table' AND name='{table}'")
            if cursor.fetchone():
                cursor.execute(f"SELECT COUNT(*) FROM {table}")
                count = cursor.fetchone()[0]
                print(f"   {table}: {count} rows")
        
        conn.close()
        
        print("\n" + "="*60)
        print("✅ DATABASE CLEANED!")
        print("="*60 + "\n")
        
        return 0
        
    except Exception as e:
        print(f"\n❌ Error: {e}")
        import traceback
        traceback.print_exc()
        return 1

if __name__ == "__main__":
    exit(clean_all_fake_data())
