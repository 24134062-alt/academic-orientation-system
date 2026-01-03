# -*- coding: utf-8 -*-
"""Export courses from database to JSON file for frontend"""

import sys
import io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

import sqlite3
import json
from pathlib import Path

def export_courses():
    """Export courses from database to JSON"""
    db_path = Path('acadpath.db')
    output_path = Path('../frontend/data/courses.json')
    
    if not db_path.exists():
        print(f"❌ Database not found: {db_path}")
        return 1
    
    try:
        conn = sqlite3.connect(str(db_path))
        cursor = conn.cursor()
        
        cursor.execute("""
            SELECT id, title, provider, instructor, description, 
                   duration, level, rating, price, url, tags
            FROM courses
        """)
        
        courses = []
        for row in cursor.fetchall():
            courses.append({
                'id': row[0],
                'title': row[1],
                'provider': row[2],
                'instructor': row[3],
                'description': row[4],
                'duration': row[5],
                'level': row[6],
                'rating': row[7],
                'price': row[8],
                'url': row[9],
                'tags': row[10]
            })
        
        conn.close()
        
        # Write to JSON file
        output_path.parent.mkdir(parents=True, exist_ok=True)
        with open(output_path, 'w', encoding='utf-8') as f:
            json.dump(courses, f, indent=2, ensure_ascii=False)
        
        print(f"✅ Exported {len(courses)} courses to {output_path}")
        return 0
        
    except Exception as e:
        print(f"❌ Error: {e}")
        return 1

if __name__ == "__main__":
    exit(export_courses())
