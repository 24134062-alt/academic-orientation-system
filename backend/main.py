# AcadPath Backend API

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime
import uvicorn

app = FastAPI(
    title="AcadPath API",
    description="Academic Orientation System API",
    version="1.0.0"
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ========================================
# MODELS
# ========================================

class User(BaseModel):
    id: str
    name: str
    email: str
    avatar: Optional[str] = None
    role: str = "student"
    gpa: Optional[float] = None
    year: Optional[int] = None
    institution: Optional[str] = None

class Goal(BaseModel):
    id: str
    user_id: str
    title: str
    description: Optional[str] = None
    target_date: Optional[str] = None
    progress: int = 0
    priority: str = "medium"  # high, medium, low
    is_primary: bool = False
    milestones: List[dict] = []

class Course(BaseModel):
    id: str
    title: str
    provider: str
    instructor: Optional[str] = None
    duration: Optional[str] = None
    level: str = "beginner"
    rating: Optional[float] = None
    enrolled: int = 0
    price: float = 0.0
    tags: List[str] = []
    thumbnail: Optional[str] = None

class EnrolledCourse(BaseModel):
    id: str
    user_id: str
    course_id: str
    progress: int = 0
    status: str = "in_progress"  # in_progress, completed, paused
    started_at: str
    deadline: Optional[str] = None

class Project(BaseModel):
    id: str
    user_id: str
    title: str
    description: Optional[str] = None
    status: str = "active"  # active, completed, archived
    progress: int = 0
    tags: List[str] = []
    goal_id: Optional[str] = None

class Competition(BaseModel):
    id: str
    title: str
    description: Optional[str] = None
    deadline: str
    prize: Optional[str] = None
    team_size: str = "individual"
    location: str = "online"
    category: str
    is_registered: bool = False

class Mentor(BaseModel):
    id: str
    name: str
    title: str
    expertise: List[str] = []
    rating: float = 5.0
    mentees_count: int = 0
    availability: str = "available"  # available, limited, booked
    avatar: Optional[str] = None

class Thread(BaseModel):
    id: str
    author_id: str
    author_name: str
    author_handle: str
    content: str
    tags: List[str] = []
    likes: int = 0
    replies_count: int = 0
    reposts: int = 0
    created_at: str
    is_question: bool = False

# ========================================
# SAMPLE DATA
# ========================================

users_db = {
    "user_1": User(
        id="user_1",
        name="John Doe",
        email="john@example.com",
        role="student",
        gpa=3.75,
        year=3,
        institution="HCMUT"
    )
}

goals_db = {
    "goal_1": Goal(
        id="goal_1",
        user_id="user_1",
        title="Study Abroad - Computer Science",
        description="Master's degree in CS at a top US university",
        target_date="2025-09-01",
        progress=45,
        priority="high",
        is_primary=True,
        milestones=[
            {"title": "Research universities", "completed": True},
            {"title": "Take GRE", "completed": True},
            {"title": "IELTS 7.5+", "completed": False},
            {"title": "Submit applications", "completed": False}
        ]
    ),
    "goal_2": Goal(
        id="goal_2",
        user_id="user_1",
        title="IELTS 7.5+",
        target_date="2025-03-01",
        progress=70,
        priority="medium"
    )
}

courses_db = {
    "course_1": Course(
        id="course_1",
        title="Machine Learning Specialization",
        provider="Coursera",
        instructor="Andrew Ng",
        duration="3 months",
        level="intermediate",
        rating=4.9,
        enrolled=125000,
        tags=["ML", "AI", "Python"]
    ),
    "course_2": Course(
        id="course_2",
        title="Data Structures & Algorithms",
        provider="Udemy",
        instructor="William Fiset",
        duration="24 hours",
        level="intermediate",
        rating=4.8,
        enrolled=85000,
        tags=["DSA", "Coding Interview"]
    )
}

# ========================================
# ENDPOINTS
# ========================================

@app.get("/")
async def root():
    return {"message": "Welcome to AcadPath API", "version": "1.0.0"}

# --- Users ---
@app.get("/api/users/{user_id}")
async def get_user(user_id: str):
    if user_id not in users_db:
        raise HTTPException(status_code=404, detail="User not found")
    return users_db[user_id]

@app.get("/api/users/{user_id}/stats")
async def get_user_stats(user_id: str):
    return {
        "gpa": 3.75,
        "courses_completed": 12,
        "research_papers": 2,
        "competitions": 5,
        "projects": 4,
        "connections": 48
    }

# --- Goals ---
@app.get("/api/users/{user_id}/goals")
async def get_goals(user_id: str):
    user_goals = [g for g in goals_db.values() if g.user_id == user_id]
    return user_goals

@app.get("/api/goals/{goal_id}")
async def get_goal(goal_id: str):
    if goal_id not in goals_db:
        raise HTTPException(status_code=404, detail="Goal not found")
    return goals_db[goal_id]

@app.post("/api/goals")
async def create_goal(goal: Goal):
    goals_db[goal.id] = goal
    return {"message": "Goal created", "goal": goal}

@app.put("/api/goals/{goal_id}/progress")
async def update_goal_progress(goal_id: str, progress: int):
    if goal_id not in goals_db:
        raise HTTPException(status_code=404, detail="Goal not found")
    goals_db[goal_id].progress = progress
    return {"message": "Progress updated", "progress": progress}

# --- Courses ---
@app.get("/api/courses")
async def get_courses(category: Optional[str] = None, level: Optional[str] = None):
    courses = list(courses_db.values())
    if category:
        courses = [c for c in courses if category.lower() in [t.lower() for t in c.tags]]
    if level:
        courses = [c for c in courses if c.level == level]
    return courses

@app.get("/api/courses/{course_id}")
async def get_course(course_id: str):
    if course_id not in courses_db:
        raise HTTPException(status_code=404, detail="Course not found")
    return courses_db[course_id]

@app.get("/api/courses/featured")
async def get_featured_courses():
    return list(courses_db.values())[:5]

# --- My Learning ---
@app.get("/api/users/{user_id}/enrolled")
async def get_enrolled_courses(user_id: str, status: Optional[str] = None):
    # Sample enrolled courses
    enrolled = [
        {
            "id": "enroll_1",
            "course": courses_db.get("course_1"),
            "progress": 67,
            "status": "in_progress",
            "deadline": "2025-01-15"
        },
        {
            "id": "enroll_2", 
            "course": courses_db.get("course_2"),
            "progress": 40,
            "status": "in_progress",
            "deadline": "2025-02-01"
        }
    ]
    if status:
        enrolled = [e for e in enrolled if e["status"] == status]
    return enrolled

# --- Competitions ---
@app.get("/api/competitions")
async def get_competitions(category: Optional[str] = None):
    competitions = [
        {
            "id": "comp_1",
            "title": "VinGroup Science Challenge 2025",
            "description": "AI/ML research competition",
            "deadline": "2025-01-15",
            "prize": "$10,000",
            "team_size": "2-4",
            "location": "Online",
            "category": "AI",
            "is_registered": True
        },
        {
            "id": "comp_2",
            "title": "Google Code Jam 2025",
            "description": "Algorithmic programming competition",
            "deadline": "2025-01-28",
            "prize": "$15,000",
            "team_size": "Individual",
            "location": "Online",
            "category": "Programming"
        }
    ]
    if category:
        competitions = [c for c in competitions if c["category"].lower() == category.lower()]
    return competitions

@app.get("/api/users/{user_id}/competitions")
async def get_user_competitions(user_id: str):
    return {
        "registered": 3,
        "completed": 5,
        "medals": 2,
        "points": 1250
    }

# --- Mentors ---
@app.get("/api/mentors")
async def get_mentors(expertise: Optional[str] = None):
    mentors = [
        Mentor(
            id="mentor_1",
            name="Huy Tran",
            title="Software Engineer @ Google",
            expertise=["Study Abroad", "SWE Career"],
            rating=4.9,
            mentees_count=23,
            availability="available"
        ),
        Mentor(
            id="mentor_2",
            name="Dr. Nguyen Linh",
            title="AI Researcher @ VinAI",
            expertise=["ML Research", "PhD Application"],
            rating=5.0,
            mentees_count=15,
            availability="available"
        )
    ]
    if expertise:
        mentors = [m for m in mentors if expertise.lower() in [e.lower() for e in m.expertise]]
    return mentors

@app.get("/api/users/{user_id}/mentors")
async def get_user_mentors(user_id: str):
    return [
        {
            "mentor_id": "mentor_1",
            "name": "Huy Tran",
            "next_session": "2025-01-05T20:00:00"
        },
        {
            "mentor_id": "mentor_2",
            "name": "Dr. Nguyen Linh",
            "next_session": "2025-01-08T19:00:00"
        }
    ]

# --- Network / Threads ---
@app.get("/api/threads")
async def get_threads(tag: Optional[str] = None):
    threads = [
        Thread(
            id="thread_1",
            author_id="user_2",
            author_name="Minh Anh",
            author_handle="@minhanh_cs",
            content="Just got accepted to CMU for CS Master's! 🎉 Happy to share my journey and tips!",
            tags=["Success Story", "Study Abroad"],
            likes=142,
            replies_count=23,
            reposts=45,
            created_at="2025-01-01T10:00:00"
        ),
        Thread(
            id="thread_2",
            author_id="user_3",
            author_name="Hoang Nam",
            author_handle="@hoangnam_dev",
            content="Tips for IELTS Speaking: Practice with AI tools daily, record yourself, join speaking clubs",
            tags=["IELTS", "Tips"],
            likes=89,
            replies_count=12,
            reposts=28,
            created_at="2025-01-01T08:30:00"
        )
    ]
    if tag:
        threads = [t for t in threads if tag.lower() in [tg.lower() for tg in t.tags]]
    return threads

@app.post("/api/threads")
async def create_thread(thread: Thread):
    return {"message": "Thread created", "thread": thread}

# --- Dashboard ---
@app.get("/api/users/{user_id}/dashboard")
async def get_dashboard(user_id: str):
    return {
        "user": users_db.get(user_id),
        "stats": {
            "gpa": 3.75,
            "research_progress": 45,
            "competitions": 5,
            "courses_in_progress": 3
        },
        "primary_goal": goals_db.get("goal_1"),
        "upcoming_deadlines": [
            {"title": "ML Course Module 4", "date": "2025-01-15"},
            {"title": "ICPC Regional", "date": "2025-02-15"}
        ],
        "recommendations": [
            {"type": "course", "title": "Advanced NLP", "match": 92},
            {"type": "competition", "title": "Kaggle ML Challenge", "match": 88}
        ]
    }

# ========================================
# RUN SERVER
# ========================================

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000, reload=True)
