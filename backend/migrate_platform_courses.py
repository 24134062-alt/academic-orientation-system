# -*- coding: utf-8 -*-
"""
Database Migration: Add Platform Course Support
Creates tables for hosting courses directly on AcadPath platform
"""

import sys
import io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

import sqlite3
from pathlib import Path
from datetime import datetime

def run_migration():
    """Add platform course tables to database"""
    db_path = Path('acadpath.db')
    
    if not db_path.exists():
        print(f"❌ Database not found: {db_path}")
        return 1
    
    try:
        conn = sqlite3.connect(str(db_path))
        cursor = conn.cursor()
        
        print("\n" + "="*60)
        print("🔄 DATABASE MIGRATION: Platform Course Support")
        print("="*60 + "\n")
        
        # Step 1: Add course_type column to courses table
        print("1️⃣  Adding course_type to courses table...")
        try:
            cursor.execute("""
                ALTER TABLE courses 
                ADD COLUMN course_type TEXT DEFAULT 'external'
            """)
            print("   ✅ Added course_type column")
        except sqlite3.OperationalError as e:
            if "duplicate column" in str(e).lower():
                print("   ⚠️  Column already exists, skipping")
            else:
                raise
        
        # Step 2: Create platform_courses table
        print("\n2️⃣  Creating platform_courses table...")
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS platform_courses (
                id TEXT PRIMARY KEY,
                course_id TEXT UNIQUE NOT NULL,
                created_by_user_id TEXT,
                status TEXT CHECK(status IN ('draft', 'published', 'archived')) DEFAULT 'draft',
                total_enrollments INTEGER DEFAULT 0,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
            )
        """)
        print("   ✅ Created platform_courses table")
        
        # Step 3: Create course_modules table
        print("\n3️⃣  Creating course_modules table...")
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS course_modules (
                id TEXT PRIMARY KEY,
                course_id TEXT NOT NULL,
                title TEXT NOT NULL,
                description TEXT,
                order_index INTEGER NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (course_id) REFERENCES platform_courses(course_id) ON DELETE CASCADE
            )
        """)
        print("   ✅ Created course_modules table")
        
        # Step 4: Create course_lessons table
        print("\n4️⃣  Creating course_lessons table...")
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS course_lessons (
                id TEXT PRIMARY KEY,
                module_id TEXT NOT NULL,
                title TEXT NOT NULL,
                content_type TEXT CHECK(content_type IN ('text', 'video', 'quiz', 'assignment')) DEFAULT 'text',
                content TEXT,
                video_url TEXT,
                duration_minutes INTEGER DEFAULT 0,
                order_index INTEGER NOT NULL,
                is_preview BOOLEAN DEFAULT 0,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (module_id) REFERENCES course_modules(id) ON DELETE CASCADE
            )
        """)
        print("   ✅ Created course_lessons table")
        
        # Step 5: Create lesson_attachments table (for files, images, etc.)
        print("\n5️⃣  Creating lesson_attachments table...")
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS lesson_attachments (
                id TEXT PRIMARY KEY,
                lesson_id TEXT NOT NULL,
                file_name TEXT NOT NULL,
                file_url TEXT NOT NULL,
                file_type TEXT,
                file_size INTEGER,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (lesson_id) REFERENCES course_lessons(id) ON DELETE CASCADE
            )
        """)
        print("   ✅ Created lesson_attachments table")
        
        # Step 6: Create course_enrollments table
        print("\n6️⃣  Creating course_enrollments table...")
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS course_enrollments (
                id TEXT PRIMARY KEY,
                user_id TEXT NOT NULL,
                course_id TEXT NOT NULL,
                enrolled_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                progress_percent INTEGER DEFAULT 0,
                last_accessed_lesson_id TEXT,
                completed_at TIMESTAMP,
                FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
                UNIQUE(user_id, course_id)
            )
        """)
        print("   ✅ Created course_enrollments table")
        
        # Step 7: Create lesson_progress table
        print("\n7️⃣  Creating lesson_progress table...")
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS lesson_progress (
                id TEXT PRIMARY KEY,
                enrollment_id TEXT NOT NULL,
                lesson_id TEXT NOT NULL,
                completed BOOLEAN DEFAULT 0,
                completed_at TIMESTAMP,
                watch_time_seconds INTEGER DEFAULT 0,
                FOREIGN KEY (enrollment_id) REFERENCES course_enrollments(id) ON DELETE CASCADE,
                FOREIGN KEY (lesson_id) REFERENCES course_lessons(id) ON DELETE CASCADE,
                UNIQUE(enrollment_id, lesson_id)
            )
        """)
        print("   ✅ Created lesson_progress table")
        
        # Commit changes
        conn.commit()
        
        # Verify tables
        print("\n📋 Verifying tables...")
        cursor.execute("""
            SELECT name FROM sqlite_master 
            WHERE type='table' AND name LIKE '%course%'
            ORDER BY name
        """)
        tables = cursor.fetchall()
        print("\n   Tables created:")
        for table in tables:
            cursor.execute(f"SELECT COUNT(*) FROM {table[0]}")
            count = cursor.fetchone()[0]
            print(f"   ✅ {table[0]} ({count} rows)")
        
        conn.close()
        
        print("\n" + "="*60)
        print("✅ MIGRATION COMPLETE!")
        print("="*60 + "\n")
        
        return 0
        
    except Exception as e:
        print(f"\n❌ Migration failed: {e}")
        import traceback
        traceback.print_exc()
        return 1

if __name__ == "__main__":
    exit(run_migration())
