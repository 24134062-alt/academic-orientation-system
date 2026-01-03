# -*- coding: utf-8 -*-
"""
Platform Courses API Routes
Handles creation and management of platform-hosted courses
"""

from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
from uuid import uuid4
import sqlite3

router = APIRouter()

# ============================================================================
# Models
# ============================================================================

class PlatformCourseCreate(BaseModel):
    title: str
    provider: str
    instructor: str
    description: Optional[str] = ""
    level: str = "beginner"
    price: float = 0.0
    duration: Optional[str] = None
    tags: List[str] = []
    thumbnail: Optional[str] = ""

class ModuleCreate(BaseModel):
    title: str
    description: Optional[str] = ""

class LessonCreate(BaseModel):
    title: str
    content_type: str  # 'text', 'video', 'quiz', 'assignment'
    content: Optional[str] = ""
    video_url: Optional[str] = None
    duration_minutes: int = 0
    is_preview: bool = False

class ModuleUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    order_index: Optional[int] = None

class LessonUpdate(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None
    video_url: Optional[str] = None
    duration_minutes: Optional[int] = None
    order_index: Optional[int] = None

# ============================================================================
# Database Helper
# ============================================================================

def get_db():
    conn = sqlite3.connect('acadpath.db')
    conn.row_factory = sqlite3.Row
    return conn

# ============================================================================
# Platform Course Endpoints
# ============================================================================

@router.post("/api/platform-courses")
async def create_platform_course(data: PlatformCourseCreate):
    """Create a new platform-hosted course"""
    conn = get_db()
    cursor = conn.cursor()
    
    try:
        # Generate IDs
        course_id = str(uuid4())
        platform_course_id = str(uuid4())
        
        # Create base course record
        cursor.execute("""
            INSERT INTO courses (
                id, title, provider, instructor, description, duration, level, 
                rating, enrolled_count, price, thumbnail, url, tags, is_featured, 
                course_type, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            course_id, data.title, data.provider, data.instructor, data.description,
            data.duration, data.level, 0.0, 0, data.price, data.thumbnail, "",
            str(data.tags), False, "platform", datetime.utcnow()
        ))
        
        # Create platform course record
        # Note: In a real app, we would get user_id from dependency
        user_id = "user_1" # Fallback for now, should be from auth
        cursor.execute("""
            INSERT INTO platform_courses (
                id, course_id, created_by_user_id, status, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?)
        """, (
            platform_course_id, course_id, user_id,
            "draft", datetime.utcnow(), datetime.utcnow()
        ))
        
        conn.commit()
        conn.close()
        
        return {
            "id": course_id,
            "platform_course_id": platform_course_id,
            "status": "draft",
            "message": "Platform course created successfully"
        }
        
    except Exception as e:
        conn.close()
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/api/platform-courses/{course_id}")
async def get_platform_course(course_id: str):
    """Get platform course with all modules and lessons"""
    conn = get_db()
    cursor = conn.cursor()
    
    try:
        # Get course info
        cursor.execute("""
            SELECT c.*, pc.status, pc.total_enrollments
            FROM courses c
            JOIN platform_courses pc ON c.id = pc.course_id
            WHERE c.id = ? AND c.course_type = 'platform'
        """, (course_id,))
        
        course = cursor.fetchone()
        if not course:
            raise HTTPException(status_code=404, detail="Course not found")
        
        course_data = dict(course)
        
        # Get modules
        cursor.execute("""
            SELECT * FROM course_modules
            WHERE course_id = ?
            ORDER BY order_index
        """, (course_id,))
        
        modules = []
        for module_row in cursor.fetchall():
            module = dict(module_row)
            
            # Get lessons for this module
            cursor.execute("""
                SELECT * FROM course_lessons
                WHERE module_id = ?
                ORDER BY order_index
            """, (module['id'],))
            
            module['lessons'] = [dict(lesson) for lesson in cursor.fetchall()]
            modules.append(module)
        
        course_data['modules'] = modules
        conn.close()
        
        return course_data
        
    except HTTPException:
        conn.close()
        raise
    except Exception as e:
        conn.close()
        raise HTTPException(status_code=500, detail=str(e))

@router.put("/api/platform-courses/{course_id}/publish")
async def publish_course(course_id: str):
    """Publish a platform course"""
    conn = get_db()
    cursor = conn.cursor()
    
    try:
        cursor.execute("""
            UPDATE platform_courses
            SET status = 'published', updated_at = ?
            WHERE course_id = ?
        """, (datetime.utcnow(), course_id))
        
        if cursor.rowcount == 0:
            raise HTTPException(status_code=404, detail="Course not found")
        
        conn.commit()
        conn.close()
        
        return {"message": "Course published successfully"}
        
    except HTTPException:
        conn.close()
        raise
    except Exception as e:
        conn.close()
        raise HTTPException(status_code=500, detail=str(e))

# ============================================================================
# Module Endpoints
# ============================================================================

@router.post("/api/platform-courses/{course_id}/modules")
async def create_module(course_id: str, data: ModuleCreate):
    """Add a module to a platform course"""
    conn = get_db()
    cursor = conn.cursor()
    
    try:
        # Get current max order_index
        cursor.execute("""
            SELECT COALESCE(MAX(order_index), -1) as max_order
            FROM course_modules
            WHERE course_id = ?
        """, (course_id,))
        
        max_order = cursor.fetchone()[0]
        
        # Create module
        module_id = str(uuid4())
        cursor.execute("""
            INSERT INTO course_modules (
                id, course_id, title, description, order_index, created_at
            ) VALUES (?, ?, ?, ?, ?, ?)
        """, (
            module_id, course_id, data.title, data.description,
            max_order + 1, datetime.utcnow()
        ))
        
        conn.commit()
        conn.close()
        
        return {
            "id": module_id,
            "message": "Module created successfully"
        }
        
    except Exception as e:
        conn.close()
        raise HTTPException(status_code=500, detail=str(e))

@router.put("/api/modules/{module_id}")
async def update_module(module_id: str, data: ModuleUpdate):
    """Update a module"""
    conn = get_db()
    cursor = conn.cursor()
    
    try:
        updates = []
        values = []
        
        if data.title is not None:
            updates.append("title = ?")
            values.append(data.title)
        if data.description is not None:
            updates.append("description = ?")
            values.append(data.description)
        if data.order_index is not None:
            updates.append("order_index = ?")
            values.append(data.order_index)
        
        if not updates:
            return {"message": "Nothing to update"}
        
        values.append(module_id)
        cursor.execute(f"""
            UPDATE course_modules
            SET {', '.join(updates)}
            WHERE id = ?
        """, values)
        
        conn.commit()
        conn.close()
        
        return {"message": "Module updated successfully"}
        
    except Exception as e:
        conn.close()
        raise HTTPException(status_code=500, detail=str(e))

@router.delete("/api/modules/{module_id}")
async def delete_module(module_id: str):
    """Delete a module and all its lessons"""
    conn = get_db()
    cursor = conn.cursor()
    
    try:
        cursor.execute("DELETE FROM course_modules WHERE id = ?", (module_id,))
        
        if cursor.rowcount == 0:
            raise HTTPException(status_code=404, detail="Module not found")
        
        conn.commit()
        conn.close()
        
        return {"message": "Module deleted successfully"}
        
    except HTTPException:
        conn.close()
        raise
    except Exception as e:
        conn.close()
        raise HTTPException(status_code=500, detail=str(e))

# ============================================================================
# Lesson Endpoints
# ============================================================================

@router.post("/api/modules/{module_id}/lessons")
async def create_lesson(module_id: str, data: LessonCreate):
    """Add a lesson to a module"""
    conn = get_db()
    cursor = conn.cursor()
    
    try:
        # Get current max order_index
        cursor.execute("""
            SELECT COALESCE(MAX(order_index), -1) as max_order
            FROM course_lessons
            WHERE module_id = ?
        """, (module_id,))
        
        max_order = cursor.fetchone()[0]
        
        # Create lesson
        lesson_id = str(uuid4())
        cursor.execute("""
            INSERT INTO course_lessons (
                id, module_id, title, content_type, content, video_url,
                duration_minutes, order_index, is_preview, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            lesson_id, module_id, data.title, data.content_type, data.content,
            data.video_url, data.duration_minutes, max_order + 1,
            data.is_preview, datetime.utcnow()
        ))
        
        conn.commit()
        conn.close()
        
        return {
            "id": lesson_id,
            "message": "Lesson created successfully"
        }
        
    except Exception as e:
        conn.close()
        raise HTTPException(status_code=500, detail=str(e))

@router.put("/api/lessons/{lesson_id} ")
async def update_lesson(lesson_id: str, data: LessonUpdate):
    """Update a lesson"""
    conn = get_db()
    cursor = conn.cursor()
    
    try:
        updates = []
        values = []
        
        if data.title is not None:
            updates.append("title = ?")
            values.append(data.title)
        if data.content is not None:
            updates.append("content = ?")
            values.append(data.content)
        if data.video_url is not None:
            updates.append("video_url = ?")
            values.append(data.video_url)
        if data.duration_minutes is not None:
            updates.append("duration_minutes = ?")
            values.append(data.duration_minutes)
        if data.order_index is not None:
            updates.append("order_index = ?")
            values.append(data.order_index)
        
        if not updates:
            return {"message": "Nothing to update"}
        
        values.append(lesson_id)
        cursor.execute(f"""
            UPDATE course_lessons
            SET {', '.join(updates)}
            WHERE id = ?
        """, values)
        
        conn.commit()
        conn.close()
        
        return {"message": "Lesson updated successfully"}
        
    except Exception as e:
        conn.close()
        raise HTTPException(status_code=500, detail=str(e))

@router.delete("/api/lessons/{lesson_id}")
async def delete_lesson(lesson_id: str):
    """Delete a lesson"""
    conn = get_db()
    cursor = conn.cursor()
    
    try:
        cursor.execute("DELETE FROM course_lessons WHERE id = ?", (lesson_id,))
        
        if cursor.rowcount == 0:
            raise HTTPException(status_code=404, detail="Lesson not found")
        
        conn.commit()
        conn.close()
        
        return {"message": "Lesson deleted successfully"}
        
    except HTTPException:
        conn.close()
        raise
    except Exception as e:
        conn.close()
        raise HTTPException(status_code=500, detail=str(e))
