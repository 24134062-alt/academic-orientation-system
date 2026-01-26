# AcadPath Backend API - Full Version
# với Database, Authentication, Notifications

from fastapi import FastAPI, HTTPException, Depends, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordRequestForm
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime, timedelta
from uuid import uuid4
import uvicorn
import logging

# Configure logging to see errors in console
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Local imports
from database import (
    init_db, seed_db, get_db, SessionLocal,
    User as DBUser, Goal as DBGoal, Course as DBCourse,
    EnrolledCourse as DBEnrolledCourse, Competition as DBCompetition,
    Mentor as DBMentor, Thread as DBThread, Notification as DBNotification,
    Project as DBProject, UserCompetition as DBUserCompetition,
    PlatformCourse as DBPlatformCourse, CourseModule as DBModule,
    CourseLesson as DBLesson, CourseEnrollment, LessonProgress
)
from auth import (
    get_password_hash, verify_password, create_access_token,
    get_current_user, Token, UserCreate, TokenData, ACCESS_TOKEN_EXPIRE_MINUTES,
    ForgotPassword, ResetPassword, create_password_reset_token, verify_password_reset_token,
    UserUpdate
)

# Initialize app
app = FastAPI(
    title="AcadPath API",
    description="Academic Orientation System API with Auth & Database",
    version="2.0.0"
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Import and include platform courses router
try:
    from routes.platform_courses import router as platform_courses_router
    app.include_router(platform_courses_router, tags=["Platform Courses"])
    print("[INFO] Platform Courses router loaded")
except ImportError as e:
    print(f"[WARNING] Could not load platform courses router: {e}")

@app.get("/")
async def root():
    return {
        "status": "online",
        "message": "AcadPath API is running",
        "version": "2.0.0",
        "docs": "/docs"
    }

# ========================================
# PYDANTIC MODELS
# ========================================

class UserResponse(BaseModel):
    id: str
    email: str
    name: str
    avatar: Optional[str] = None
    role: str
    gpa: Optional[float] = None
    year: Optional[int] = None
    institution: Optional[str] = None
    bio: Optional[str] = None

class GoalCreate(BaseModel):
    title: str
    description: Optional[str] = None
    target_date: Optional[str] = None
    priority: str = "medium"
    is_primary: bool = False

class GoalResponse(BaseModel):
    id: str
    user_id: str
    title: str
    description: Optional[str] = None
    target_date: Optional[str] = None
    progress: int
    priority: str
    is_primary: bool
    milestones: List[dict] = []

class NotificationResponse(BaseModel):
    id: str
    title: str
    message: str
    type: str
    is_read: bool
    created_at: datetime

class CourseCreate(BaseModel):
    title: str
    provider: str
    instructor: Optional[str] = None
    description: Optional[str] = None
    duration: Optional[str] = None
    level: str = "beginner"
    price: float = 0.0
    thumbnail: Optional[str] = None
    url: Optional[str] = None
    tags: List[str] = []
    course_type: str = "external" # external or platform

class LessonSchema(BaseModel):
    title: str
    content_type: str = "text"
    content: Optional[str] = None
    video_url: Optional[str] = None
    duration_minutes: int = 0
    is_preview: bool = False

class ModuleSchema(BaseModel):
    title: str
    description: Optional[str] = None
    lessons: List[LessonSchema] = []

class PlatformCourseCreate(BaseModel):
    course_info: CourseCreate
    modules: List[ModuleSchema] = []

class ProjectCreate(BaseModel):
    title: str
    description: Optional[str] = None
    status: str = "active"
    progress: int = 0
    technologies: List[str] = []
    goal_id: Optional[str] = None

# ========================================
# STARTUP
# ========================================

@app.on_event("startup")
async def startup():
    init_db()
    seed_db()
    print("[INFO] AcadPath API v2.0 started")

# ========================================
# AUTH ROUTES
# ========================================

@app.post("/auth/register", response_model=Token)
async def register(user_data: UserCreate):
    """Register a new user"""
    db = SessionLocal()
    
    # Check if email exists
    existing = db.query(DBUser).filter(DBUser.email == user_data.email).first()
    if existing:
        db.close()
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Create user
    user = DBUser(
        id=str(uuid4()),
        email=user_data.email,
        hashed_password=get_password_hash(user_data.password),
        name=user_data.name,
        institution=user_data.institution,
        year=user_data.year,
        role=user_data.role
    )
    db.add(user)
    
    # Create welcome notification
    notification = DBNotification(
        id=str(uuid4()),
        user_id=user.id,
        title="Welcome to AcadPath!",
        message="Start by setting your primary goal and exploring courses.",
        type="success"
    )
    db.add(notification)
    
    db.commit()
    
    # Create token before closing DB to avoid DetachedInstanceError
    access_token = create_access_token(data={"sub": user.id, "email": user.email})
    response = Token(access_token=access_token, token_type="bearer", user_id=user.id, name=user.name)
    
    db.close()
    return response

@app.post("/auth/login", response_model=Token)
async def login(form_data: OAuth2PasswordRequestForm = Depends()):
    """Login and get access token"""
    db = SessionLocal()
    user = db.query(DBUser).filter(DBUser.email == form_data.username).first()
    
    if not user or not verify_password(form_data.password, user.hashed_password):
        db.close()
        raise HTTPException(status_code=400, detail="Incorrect email or password")
    
    # Create token
    access_token = create_access_token(data={"sub": user.id, "email": user.email})
    db.close()
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user_id": user.id,
        "name": user.name
    }

@app.post("/auth/forgot-password")
async def forgot_password(data: ForgotPassword):
    """Request password reset (Secure JWT)"""
    db = SessionLocal()
    user = db.query(DBUser).filter(DBUser.email == data.email).first()
    db.close()
    
    # We always return 200 for security reasons (don't reveal if email exists)
    if user:
        # Create secure short-lived token
        reset_token = create_password_reset_token(user.id)
        
        # In real app: Send email with token
        # Simulation: Log to terminal for developer
        # Note: In production, this should come from configuration
        reset_link = f"/reset-password.html?token={reset_token}"
        print("\n" + "="*50)
        print(f"📧 PASSWORD RESET EMAIL (SIMULATION)")
        print(f"To: {data.email}")
        print(f"Link: {reset_link}")
        print("="*50 + "\n")
    
    return {"message": "If this email is registered, a reset link has been sent."}

@app.post("/auth/reset-password")
async def reset_password(data: ResetPassword):
    """Reset password using secure JWT token"""
    user_id = verify_password_reset_token(data.token)
    
    if not user_id:
        raise HTTPException(status_code=400, detail="Mã xác thực không hợp lệ hoặc đã hết hạn")
        
    db = SessionLocal()
    user = db.query(DBUser).filter(DBUser.id == user_id).first()
    
    if not user:
        db.close()
        raise HTTPException(status_code=404, detail="Người dùng không tồn tại")
        
    user.hashed_password = get_password_hash(data.new_password)
    db.commit()
    db.close()
    
    return {"message": "Mật khẩu đã được cập nhật thành công"}

@app.post("/auth/change-password")
async def change_password(
    old_password: str, 
    new_password: str, 
    current_user: TokenData = Depends(get_current_user)
):
    """Change password for logged-in user"""
    db = SessionLocal()
    user = db.query(DBUser).filter(DBUser.id == current_user.user_id).first()
    
    if not user or not verify_password(old_password, user.hashed_password):
        db.close()
        raise HTTPException(status_code=400, detail="Mật khẩu cũ không chính xác")
        
    user.hashed_password = get_password_hash(new_password)
    db.commit()
    db.close()
    
    return {"message": "Đổi mật khẩu thành công"}

@app.put("/auth/update")
async def update_profile(
    data: UserUpdate,
    current_user: TokenData = Depends(get_current_user)
):
    """Update user profile information"""
    db = SessionLocal()
    user = db.query(DBUser).filter(DBUser.id == current_user.user_id).first()
    
    if not user:
        db.close()
        raise HTTPException(status_code=404, detail="User not found")
        
    # Update fields if provided
    if data.name is not None: user.name = data.name
    if data.bio is not None: user.bio = data.bio
    if data.institution is not None: user.institution = data.institution
    if data.year is not None: user.year = data.year
    if data.gpa is not None: user.gpa = data.gpa
    
    db.commit()
    db.refresh(user)
    db.close()
    
    return {"message": "Profile updated successfully", "name": user.name}

@app.get("/auth/me", response_model=UserResponse)
async def get_me(current_user: TokenData = Depends(get_current_user)):
    """Get current user profile"""
    db = SessionLocal()
    user = db.query(DBUser).filter(DBUser.id == current_user.user_id).first()
    db.close()
    
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    return UserResponse(
        id=user.id, email=user.email, name=user.name,
        avatar=user.avatar, role=user.role, gpa=user.gpa,
        year=user.year, institution=user.institution, bio=user.bio
    )

# ========================================
# USER ROUTES
# ========================================

@app.get("/api/users/{user_id}")
async def get_user(user_id: str):
    db = SessionLocal()
    user = db.query(DBUser).filter(DBUser.id == user_id).first()
    db.close()
    
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    return {
        "id": user.id, "name": user.name, "email": user.email,
        "role": user.role, "gpa": user.gpa, "year": user.year,
        "institution": user.institution, "bio": user.bio
    }

@app.get("/api/users/{user_id}/stats")
async def get_user_stats(user_id: str):
    db = SessionLocal()
    user = db.query(DBUser).filter(DBUser.id == user_id).first()
    if not user:
        db.close()
        raise HTTPException(status_code=404, detail="User not found")
    
    goals_count = db.query(DBGoal).filter(DBGoal.user_id == user_id).count()
    projects_count = db.query(DBProject).filter(DBProject.user_id == user_id).count()
    courses_count = db.query(DBEnrolledCourse).filter(DBEnrolledCourse.user_id == user_id).count()
    db.close()
    
    return {
        "gpa": user.gpa or 0,
        "goals": goals_count,
        "projects": projects_count,
        "courses_enrolled": courses_count,
        "competitions": 5,
        "connections": 48
    }

# ========================================
# GOALS ROUTES
# ========================================

@app.get("/api/users/{user_id}/goals")
async def get_goals(user_id: str):
    db = SessionLocal()
    goals = db.query(DBGoal).filter(DBGoal.user_id == user_id).all()
    db.close()
    
    return [{
        "id": g.id, "user_id": g.user_id, "title": g.title,
        "description": g.description, "progress": g.progress,
        "priority": g.priority, "is_primary": g.is_primary,
        "milestones": g.milestones or []
    } for g in goals]

@app.post("/api/goals")
async def create_goal(goal: GoalCreate, current_user: TokenData = Depends(get_current_user)):
    db = SessionLocal()
    
    new_goal = DBGoal(
        id=str(uuid4()),
        user_id=current_user.user_id,
        title=goal.title,
        description=goal.description,
        priority=goal.priority,
        is_primary=goal.is_primary
    )
    db.add(new_goal)
    db.commit()
    
    goal_id = new_goal.id
    db.close()
    
    return {"message": "Goal created", "id": goal_id}

@app.put("/api/goals/{goal_id}/progress")
async def update_goal_progress(goal_id: str, progress: int):
    db = SessionLocal()
    goal = db.query(DBGoal).filter(DBGoal.id == goal_id).first()
    
    if not goal:
        db.close()
        raise HTTPException(status_code=404, detail="Goal not found")
    
    goal.progress = progress
    if progress >= 100:
        goal.status = "completed"
    
    db.commit()
    db.close()
    
    return {"message": "Progress updated", "progress": progress}

# ========================================
# COURSES ROUTES
# ========================================

@app.get("/api/courses")
async def get_courses(category: Optional[str] = None, level: Optional[str] = None):
    db = SessionLocal()
    query = db.query(DBCourse)
    
    if level:
        query = query.filter(DBCourse.level == level)
    
    courses = query.all()
    db.close()
    
    result = [{
        "id": c.id, "title": c.title, "provider": c.provider,
        "instructor": c.instructor, "level": c.level, "rating": c.rating,
        "tags": c.tags or [], "duration": c.duration, "price": c.price, 
        "url": c.url, "thumbnail": c.thumbnail
    } for c in courses]
    
    if category:
        result = [c for c in result if category.lower() in [t.lower() for t in c.get("tags", [])]]
    
    return result

@app.get("/api/courses/featured")
async def get_featured_courses():
    db = SessionLocal()
    courses = db.query(DBCourse).limit(6).all()
    db.close()
    
    return [{
        "id": c.id, "title": c.title, "provider": c.provider,
        "instructor": c.instructor, "level": c.level, "rating": c.rating,
        "tags": c.tags or [], "price": c.price, "url": c.url, "thumbnail": c.thumbnail,
        "course_type": c.course_type
    } for c in courses]

@app.get("/api/courses/{course_id}/full")
async def get_course_full(course_id: str):
    """Get full course details including modules and lessons"""
    db = SessionLocal()
    course = db.query(DBCourse).filter(DBCourse.id == course_id).first()
    
    if not course:
        db.close()
        raise HTTPException(status_code=404, detail="Course not found")
        
    # Get modules
    modules = db.query(DBModule).filter(DBModule.course_id == course_id).order_by(DBModule.order_index).all()
    
    module_list = []
    for module in modules:
        # Get lessons for each module
        lessons = db.query(DBLesson).filter(DBLesson.module_id == module.id).order_by(DBLesson.order_index).all()
        module_list.append({
            "id": module.id,
            "title": module.title,
            "description": module.description,
            "lessons": [{
                "id": lesson.id,
                "title": lesson.title,
                "content_type": lesson.content_type,
                "content": lesson.content,
                "video_url": lesson.video_url,
                "duration_minutes": lesson.duration_minutes,
                "is_preview": lesson.is_preview
            } for lesson in lessons]
        })
        
    db.close()
    
    return {
        "course": {
            "id": course.id, "title": course.title, "provider": course.provider,
            "instructor": course.instructor, "description": course.description,
            "level": course.level, "course_type": course.course_type
        },
        "curriculum": module_list
    }

@app.post("/api/platform-courses")
async def create_platform_course(data: PlatformCourseCreate, current_user: TokenData = Depends(get_current_user)):
    """Deep save for platform courses with modules and lessons"""
    db = SessionLocal()
    
    try:
        # 1. Create entry in 'courses' table
        course_id = str(uuid4())
        new_course = DBCourse(
            id=course_id,
            title=data.course_info.title,
            provider=data.course_info.provider,
            instructor=data.course_info.instructor,
            description=data.course_info.description,
            duration=data.course_info.duration,
            level=data.course_info.level,
            price=data.course_info.price,
            thumbnail=data.course_info.thumbnail,
            url=data.course_info.url,
            tags=data.course_info.tags,
            course_type="platform"
        )
        db.add(new_course)
        
        # 2. Create entry in 'platform_courses'
        platform_course = DBPlatformCourse(
            id=str(uuid4()),
            course_id=course_id,
            created_by_user_id=current_user.user_id,
            status="published" # Automatically published for simplicity in this demo
        )
        db.add(platform_course)
        
        # 3. Create modules and lessons
        for mod_idx, mod_data in enumerate(data.modules):
            module_id = str(uuid4())
            new_module = DBModule(
                id=module_id,
                course_id=course_id,
                title=mod_data.title,
                description=mod_data.description,
                order_index=mod_idx
            )
            db.add(new_module)
            
            for les_idx, les_data in enumerate(mod_data.lessons):
                new_lesson = DBLesson(
                    id=str(uuid4()),
                    module_id=module_id,
                    title=les_data.title,
                    content_type=les_data.content_type,
                    content=les_data.content,
                    video_url=les_data.video_url,
                    duration_minutes=les_data.duration_minutes,
                    order_index=les_idx,
                    is_preview=les_data.is_preview
                )
                db.add(new_lesson)
        
        db.commit()
        return {"message": "Platform course created successfully", "course_id": course_id}
        
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        db.close()

@app.post("/api/courses")
async def create_course(course: CourseCreate):
    db = SessionLocal()
    new_course = DBCourse(
        id=str(uuid4()),
        title=course.title,
        provider=course.provider,
        instructor=course.instructor,
        description=course.description,
        duration=course.duration,
        level=course.level,
        price=course.price,
        thumbnail=course.thumbnail,
        url=course.url,
        tags=course.tags
    )
    db.add(new_course)
    db.commit()
    course_id = new_course.id
    db.close()
    return {"message": "Course created successfully", "id": course_id}

@app.get("/api/users/{user_id}/enrolled-courses")
async def get_enrolled_courses(user_id: str):
    db = SessionLocal()
    enrollments = db.query(DBEnrolledCourse).filter(DBEnrolledCourse.user_id == user_id).all()
    
    result = []
    for en in enrollments:
        course = db.query(DBCourse).filter(DBCourse.id == en.course_id).first()
        if course:
            result.append({
                "id": course.id,
                "title": course.title,
                "provider": course.provider,
                "thumbnail": course.thumbnail,
                "progress": en.progress,
                "status": en.status,
                "last_accessed": en.started_at.isoformat()
            })
    db.close()
    return result

@app.post("/api/courses/{course_id}/enroll")
async def enroll_course(course_id: str, current_user: TokenData = Depends(get_current_user)):
    db = SessionLocal()
    # Check if already enrolled
    user_id = current_user.user_id
    existing = db.query(DBEnrolledCourse).filter(
        DBEnrolledCourse.user_id == user_id,
        DBEnrolledCourse.course_id == course_id
    ).first()
    
    if existing:
        db.close()
        return {"message": "Already enrolled"}
    
    new_enroll = DBEnrolledCourse(
        id=str(uuid4()),
        user_id=user_id,
        course_id=course_id,
        progress=0,
        status="in_progress",
        started_at=datetime.utcnow()
    )
    db.add(new_enroll)
    db.commit()
    db.close()
    return {"message": "Enrolled successfully"}

# ========================================
# PROJECTS ROUTES
# ========================================

@app.get("/api/projects")
async def get_projects(current_user: TokenData = Depends(get_current_user)):
    """Get all projects for a user"""
    db = SessionLocal()
    projects = db.query(DBProject).filter(DBProject.user_id == current_user.user_id).all()
    db.close()
    
    return [{
        "id": p.id, "title": p.title, "description": p.description,
        "category": p.category, "status": p.status, "progress": p.progress,
        "start_date": p.start_date.isoformat() if p.start_date else None,
        "end_date": p.end_date.isoformat() if p.end_date else None,
        "github_url": p.github_url, "demo_url": p.demo_url,
        "technologies": p.technologies or []
    } for p in projects]

@app.post("/api/projects")
async def create_project(project: ProjectCreate, current_user: TokenData = Depends(get_current_user)):
    """Create a new project"""
    db = SessionLocal()
    
    new_project = DBProject(
        id=str(uuid4()),
        user_id=current_user.user_id,
        title=project.title,
        description=project.description,
        status=project.status,
        progress=project.progress,
        tags=project.technologies,
        goal_id=project.goal_id
    )
    db.add(new_project)
    db.commit()
    
    project_id = new_project.id
    db.close()
    
    return {"message": "Project created", "id": project_id}

# ========================================
# NOTIFICATIONS ROUTES
# ========================================

@app.get("/api/notifications")
async def get_notifications(current_user: TokenData = Depends(get_current_user)):
    db = SessionLocal()
    notifications = db.query(DBNotification).filter(
        DBNotification.user_id == current_user.user_id
    ).order_by(DBNotification.created_at.desc()).limit(20).all()
    db.close()
    
    return [{
        "id": n.id, "title": n.title, "message": n.message,
        "type": n.type, "is_read": n.is_read, "link": n.link,
        "created_at": n.created_at.isoformat()
    } for n in notifications]

@app.put("/api/notifications/{notification_id}/read")
async def mark_notification_read(notification_id: str):
    db = SessionLocal()
    notification = db.query(DBNotification).filter(DBNotification.id == notification_id).first()
    
    if notification:
        notification.is_read = True
        db.commit()
    
    db.close()
    return {"message": "Marked as read"}

@app.post("/api/notifications")
async def create_notification(user_id: str, title: str, message: str, type: str = "info"):
    db = SessionLocal()
    
    notification = DBNotification(
        id=str(uuid4()),
        user_id=user_id,
        title=title,
        message=message,
        type=type
    )
    db.add(notification)
    db.commit()
    db.close()
    
    return {"message": "Notification created"}

# ========================================
# COMPETITIONS ROUTES
# ========================================

@app.get("/api/competitions")
async def get_competitions(category: Optional[str] = None):
    db = SessionLocal()
    query = db.query(DBCompetition)
    
    if category:
        query = query.filter(DBCompetition.category == category)
    
    competitions = query.all()
    db.close()
    
    return [{
        "id": c.id, "title": c.title, "description": c.description,
        "deadline": c.deadline.isoformat() if c.deadline else None,
        "prize": c.prize, "team_size": c.team_size,
        "location": c.location, "category": c.category
    } for c in competitions]

# ========================================
# MENTORS ROUTES
# ========================================

@app.get("/api/mentors")
async def get_mentors(expertise: Optional[str] = None):
    db = SessionLocal()
    mentors = db.query(DBMentor).all()
    db.close()
    
    result = [{
        "id": m.id, "name": m.name, "title": m.title,
        "expertise": m.expertise or [], "rating": m.rating,
        "mentees_count": m.mentees_count, "availability": m.availability
    } for m in mentors]
    
    if expertise:
        result = [m for m in result if expertise.lower() in [e.lower() for e in m.get("expertise", [])]]
    
    return result

# ========================================
# THREADS ROUTES
# ========================================

@app.get("/api/threads")
async def get_threads(tag: Optional[str] = None):
    db = SessionLocal()
    threads = db.query(DBThread).order_by(DBThread.created_at.desc()).limit(20).all()
    db.close()
    
    result = []
    for t in threads:
        result.append({
            "id": t.id, "author_id": t.author_id,
            "content": t.content, "tags": t.tags or [],
            "likes": t.likes, "reposts": t.reposts,
            "is_question": t.is_question,
            "created_at": t.created_at.isoformat()
        })
    
    if tag:
        result = [t for t in result if tag.lower() in [tg.lower() for tg in t.get("tags", [])]]
    
    return result

# ========================================
# DASHBOARD ROUTE
# ========================================

@app.get("/api/dashboard")
async def get_dashboard(current_user: TokenData = Depends(get_current_user)):
    user_id = current_user.user_id
    db = SessionLocal()
    user = db.query(DBUser).filter(DBUser.id == user_id).first()
    
    if not user:
        db.close()
        # Return mock data for demo
        return {
            "user": {"id": user_id, "name": "Demo User"},
            "stats": {"gpa": 3.75, "courses": 5, "goals": 3},
            "notifications_count": 2
        }
    
    primary_goal = db.query(DBGoal).filter(
        DBGoal.user_id == user_id, DBGoal.is_primary == True
    ).first()
    
    notifications_count = db.query(DBNotification).filter(
        DBNotification.user_id == user_id, DBNotification.is_read == False
    ).count()
    
    db.close()
    
    return {
        "user": {"id": user.id, "name": user.name, "gpa": user.gpa},
        "stats": {"gpa": user.gpa or 0, "research": 2, "competitions": 5},
        "primary_goal": {
            "id": primary_goal.id if primary_goal else None,
            "title": primary_goal.title if primary_goal else "Set your goal",
            "progress": primary_goal.progress if primary_goal else 0
        } if primary_goal else None,
        "notifications_count": notifications_count
    }

# ========================================
# RECOMMENDATIONS ROUTES
# ========================================

@app.get("/api/recommendations/competitions")
async def get_competition_recommendations(current_user: dict = Depends(get_current_user)):
    """Get personalized competition recommendations"""
    from recommendations import get_recommended_competitions
    
    try:
        recommendations = get_recommended_competitions(current_user['id'], limit=6)
        return recommendations
    except Exception as e:
        print(f"[ERROR] Recommendation error: {e}")
        return []

@app.get("/api/recommendations/courses")
async def get_course_recommendations(current_user: dict = Depends(get_current_user)):
    """Get personalized course recommendations"""
    from recommendations import get_recommended_courses
    
    try:
        recommendations = get_recommended_courses(current_user['id'], limit=6)
        return recommendations
    except Exception as e:
        print(f"[ERROR] Recommendation error: {e}")
        return []

# ========================================
# ROOT
# ========================================

@app.get("/")
async def root():
    return {
        "message": "Welcome to AcadPath API v2.0",
        "version": "2.0.0",
        "features": ["Authentication", "Database", "Notifications"],
        "docs": "/docs"
    }

# ========================================
# RUN
# ========================================

if __name__ == "__main__":
    uvicorn.run("main_v2:app", host="0.0.0.0", port=8000, reload=True)
