# -*- coding: utf-8 -*-
"""
Platform Courses API Routes
Handles creation and management of platform-hosted courses using SQLAlchemy
"""

from fastapi import APIRouter, HTTPException, Depends, status
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime
from uuid import uuid4

from database import get_db, Course, PlatformCourse, CourseModule, CourseLesson
from auth import get_current_user, TokenData

router = APIRouter()

# ============================================================================
# Pydantic Schemas (already defined in main_v2.py, but kept here for internal routes if needed)
# ============================================================================
from pydantic import BaseModel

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
# Platform Course Endpoints
# ============================================================================

@router.post("/api/platform-courses")
async def create_platform_course(
    data: PlatformCourseCreate, 
    db: Session = Depends(get_db),
    current_user: TokenData = Depends(get_current_user)
):
    """Create a new platform-hosted course"""
    try:
        # Create base course record
        course_id = str(uuid4())
        new_course = Course(
            id=course_id,
            title=data.title,
            provider=data.provider,
            instructor=data.instructor,
            description=data.description,
            duration=data.duration,
            level=data.level,
            rating=0.0,
            enrolled_count=0,
            price=data.price,
            thumbnail=data.thumbnail,
            url="",
            tags=data.tags,
            is_featured=False,
            course_type="platform"
        )
        db.add(new_course)
        
        # Create platform course record
        platform_course = PlatformCourse(
            id=str(uuid4()),
            course_id=course_id,
            created_by_user_id=current_user.user_id,
            status="draft"
        )
        db.add(platform_course)
        
        db.commit()
        
        return {
            "id": course_id,
            "status": "draft",
            "message": "Platform course created successfully"
        }
        
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/api/platform-courses/{course_id}")
async def get_platform_course(course_id: str, db: Session = Depends(get_db)):
    """Get platform course with all modules and lessons"""
    course = db.query(Course).filter(Course.id == course_id, Course.course_type == "platform").first()
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")
    
    pc = db.query(PlatformCourse).filter(PlatformCourse.course_id == course_id).first()
    
    # Get modules and lessons
    modules = db.query(CourseModule).filter(CourseModule.course_id == course_id).order_index().all()
    # Wait, CourseModule.course_id is ForeignKey("platform_courses.id")... 
    # Ah, in database.py: CourseModule.course_id = Column(String, ForeignKey("platform_courses.id"), nullable=False)
    # But in platform_courses.py (old), it was using the base course_id?
    # Let me check database.py again.
    # 94: course_id = Column(String, ForeignKey("platform_courses.id"), nullable=False)
    # This means CourseModule links to PlatformCourse.id, not Course.id.
    
    # Correction: Use pc.id
    if pc:
        modules = db.query(CourseModule).filter(CourseModule.course_id == pc.id).order_by(CourseModule.order_index).all()
        module_list = []
        for m in modules:
            lessons = db.query(CourseLesson).filter(CourseLesson.module_id == m.id).order_by(CourseLesson.order_index).all()
            m_dict = {
                "id": m.id,
                "title": m.title,
                "description": m.description,
                "order_index": m.order_index,
                "lessons": lessons
            }
            module_list.append(m_dict)
    else:
        module_list = []

    return {
        **{c.name: getattr(course, c.name) for c in course.__table__.columns},
        "status": pc.status if pc else "unknown",
        "total_enrollments": pc.total_enrollments if pc else 0,
        "modules": module_list
    }

@router.put("/api/platform-courses/{course_id}/publish")
async def publish_course(course_id: str, db: Session = Depends(get_db)):
    """Publish a platform course"""
    pc = db.query(PlatformCourse).filter(PlatformCourse.course_id == course_id).first()
    if not pc:
        raise HTTPException(status_code=404, detail="Course not found")
    
    pc.status = "published"
    pc.updated_at = datetime.utcnow()
    db.commit()
    
    return {"message": "Course published successfully"}

# ============================================================================
# Module Endpoints
# ============================================================================

@router.post("/api/platform-courses/{course_id}/modules")
async def create_module(course_id: str, data: ModuleCreate, db: Session = Depends(get_db)):
    """Add a module to a platform course"""
    pc = db.query(PlatformCourse).filter(PlatformCourse.course_id == course_id).first()
    if not pc:
        raise HTTPException(status_code=404, detail="Platform course not found")
    
    # Get current max order_index
    max_order = db.query(CourseModule).filter(CourseModule.course_id == pc.id).count()
    
    module_id = str(uuid4())
    new_module = CourseModule(
        id=module_id,
        course_id=pc.id,
        title=data.title,
        description=data.description,
        order_index=max_order
    )
    db.add(new_module)
    db.commit()
    
    return {
        "id": module_id,
        "message": "Module created successfully"
    }

@router.put("/api/modules/{module_id}")
async def update_module(module_id: str, data: ModuleUpdate, db: Session = Depends(get_db)):
    """Update a module"""
    module = db.query(CourseModule).filter(CourseModule.id == module_id).first()
    if not module:
        raise HTTPException(status_code=404, detail="Module not found")
    
    if data.title is not None: module.title = data.title
    if data.description is not None: module.description = data.description
    if data.order_index is not None: module.order_index = data.order_index
    
    db.commit()
    return {"message": "Module updated successfully"}

@router.delete("/api/modules/{module_id}")
async def delete_module(module_id: str, db: Session = Depends(get_db)):
    """Delete a module and all its lessons"""
    module = db.query(CourseModule).filter(CourseModule.id == module_id).first()
    if not module:
        raise HTTPException(status_code=404, detail="Module not found")
    
    # Lessons will be deleted if ondelete="CASCADE" is set, 
    # but database.py doesn't show CASCADE. Let's delete manually.
    db.query(CourseLesson).filter(CourseLesson.module_id == module_id).delete()
    db.delete(module)
    db.commit()
    
    return {"message": "Module deleted successfully"}

# ============================================================================
# Lesson Endpoints
# ============================================================================

@router.post("/api/modules/{module_id}/lessons")
async def create_lesson(module_id: str, data: LessonCreate, db: Session = Depends(get_db)):
    """Add a lesson to a module"""
    module = db.query(CourseModule).filter(CourseModule.id == module_id).first()
    if not module:
        raise HTTPException(status_code=404, detail="Module not found")
    
    max_order = db.query(CourseLesson).filter(CourseLesson.module_id == module_id).count()
    
    lesson_id = str(uuid4())
    new_lesson = CourseLesson(
        id=lesson_id,
        module_id=module_id,
        title=data.title,
        content_type=data.content_type,
        content=data.content,
        video_url=data.video_url,
        duration_minutes=data.duration_minutes,
        order_index=max_order,
        is_preview=data.is_preview
    )
    db.add(new_lesson)
    db.commit()
    
    return {
        "id": lesson_id,
        "message": "Lesson created successfully"
    }

@router.put("/api/lessons/{lesson_id}")
async def update_lesson(lesson_id: str, data: LessonUpdate, db: Session = Depends(get_db)):
    """Update a lesson"""
    lesson = db.query(CourseLesson).filter(CourseLesson.id == lesson_id).first()
    if not lesson:
        raise HTTPException(status_code=404, detail="Lesson not found")
    
    if data.title is not None: lesson.title = data.title
    if data.content is not None: lesson.content = data.content
    if data.video_url is not None: lesson.video_url = data.video_url
    if data.duration_minutes is not None: lesson.duration_minutes = data.duration_minutes
    if data.order_index is not None: lesson.order_index = data.order_index
    
    db.commit()
    return {"message": "Lesson updated successfully"}

@router.delete("/api/lessons/{lesson_id}")
async def delete_lesson(lesson_id: str, db: Session = Depends(get_db)):
    """Delete a lesson"""
    lesson = db.query(CourseLesson).filter(CourseLesson.id == lesson_id).first()
    if not lesson:
        raise HTTPException(status_code=404, detail="Lesson not found")
    
    db.delete(lesson)
    db.commit()
    
    return {"message": "Lesson deleted successfully"}
