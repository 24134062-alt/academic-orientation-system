# Database Models with SQLAlchemy
from sqlalchemy import create_engine, Column, Integer, String, Float, Boolean, DateTime, ForeignKey, Text, JSON
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, relationship
from datetime import datetime
import os

# Database setup
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATABASE_URL = os.getenv("DATABASE_URL", f"sqlite:///{os.path.join(BASE_DIR, 'acadpath.db')}")
engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False} if "sqlite" in DATABASE_URL else {})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

# ========================================
# MODELS
# ========================================

class User(Base):
    __tablename__ = "users"
    
    id = Column(String, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    name = Column(String, nullable=False)
    avatar = Column(String, nullable=True)
    role = Column(String, default="student")
    gpa = Column(Float, nullable=True)
    year = Column(Integer, nullable=True)
    institution = Column(String, nullable=True)
    bio = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    goals = relationship("Goal", back_populates="user")
    projects = relationship("Project", back_populates="user")
    enrolled_courses = relationship("EnrolledCourse", back_populates="user")
    notifications = relationship("Notification", back_populates="user")

class Goal(Base):
    __tablename__ = "goals"
    
    id = Column(String, primary_key=True, index=True)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    title = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    target_date = Column(DateTime, nullable=True)
    progress = Column(Integer, default=0)
    priority = Column(String, default="medium")  # high, medium, low
    is_primary = Column(Boolean, default=False)
    status = Column(String, default="active")  # active, completed, archived
    milestones = Column(JSON, default=list)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    user = relationship("User", back_populates="goals")

class Course(Base):
    __tablename__ = "courses"
    
    id = Column(String, primary_key=True, index=True)
    title = Column(String, nullable=False)
    provider = Column(String, nullable=False)
    instructor = Column(String, nullable=True)
    description = Column(Text, nullable=True)
    duration = Column(String, nullable=True)
    level = Column(String, default="beginner")
    rating = Column(Float, nullable=True)
    enrolled_count = Column(Integer, default=0)
    price = Column(Float, default=0.0)
    thumbnail = Column(String, nullable=True)
    url = Column(String, nullable=True)
    tags = Column(JSON, default=list)
    is_featured = Column(Boolean, default=False)
    course_type = Column(String, default="external") # external, platform
    created_at = Column(DateTime, default=datetime.utcnow)

class PlatformCourse(Base):
    __tablename__ = "platform_courses"
    
    id = Column(String, primary_key=True, index=True)
    course_id = Column(String, ForeignKey("courses.id"), unique=True, nullable=False)
    created_by_user_id = Column(String, ForeignKey("users.id"))
    status = Column(String, default="draft") # draft, published, archived
    total_enrollments = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class CourseModule(Base):
    __tablename__ = "course_modules"
    
    id = Column(String, primary_key=True, index=True)
    course_id = Column(String, ForeignKey("platform_courses.id"), nullable=False)
    title = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    order_index = Column(Integer, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

class CourseLesson(Base):
    __tablename__ = "course_lessons"
    
    id = Column(String, primary_key=True, index=True)
    module_id = Column(String, ForeignKey("course_modules.id"), nullable=False)
    title = Column(String, nullable=False)
    content_type = Column(String, default="text") # text, video, quiz, assignment
    content = Column(Text, nullable=True)
    video_url = Column(String, nullable=True)
    duration_minutes = Column(Integer, default=0)
    order_index = Column(Integer, nullable=False)
    is_preview = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)

class CourseEnrollment(Base):
    __tablename__ = "course_enrollments"
    
    id = Column(String, primary_key=True, index=True)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    course_id = Column(String, ForeignKey("courses.id"), nullable=False)
    enrolled_at = Column(DateTime, default=datetime.utcnow)
    progress_percent = Column(Integer, default=0)
    last_accessed_lesson_id = Column(String, nullable=True)
    completed_at = Column(DateTime, nullable=True)

class LessonProgress(Base):
    __tablename__ = "lesson_progress"
    
    id = Column(String, primary_key=True, index=True)
    enrollment_id = Column(String, ForeignKey("course_enrollments.id"), nullable=False)
    lesson_id = Column(String, ForeignKey("course_lessons.id"), nullable=False)
    completed = Column(Boolean, default=False)
    completed_at = Column(DateTime, nullable=True)
    watch_time_seconds = Column(Integer, default=0)

class EnrolledCourse(Base):
    __tablename__ = "enrolled_courses"
    
    id = Column(String, primary_key=True, index=True)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    course_id = Column(String, ForeignKey("courses.id"), nullable=False)
    progress = Column(Integer, default=0)
    status = Column(String, default="in_progress")  # in_progress, completed, paused
    started_at = Column(DateTime, default=datetime.utcnow)
    completed_at = Column(DateTime, nullable=True)
    deadline = Column(DateTime, nullable=True)
    
    user = relationship("User", back_populates="enrolled_courses")
    course = relationship("Course")

class Project(Base):
    __tablename__ = "projects"
    
    id = Column(String, primary_key=True, index=True)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    title = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    status = Column(String, default="active")
    progress = Column(Integer, default=0)
    tags = Column(JSON, default=list)
    goal_id = Column(String, ForeignKey("goals.id"), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    user = relationship("User", back_populates="projects")

class Competition(Base):
    __tablename__ = "competitions"
    
    id = Column(String, primary_key=True, index=True)
    title = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    deadline = Column(DateTime, nullable=False)
    prize = Column(String, nullable=True)
    team_size = Column(String, default="individual")
    location = Column(String, default="online")
    category = Column(String, nullable=False)
    url = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

class UserCompetition(Base):
    __tablename__ = "user_competitions"
    
    id = Column(String, primary_key=True, index=True)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    competition_id = Column(String, ForeignKey("competitions.id"), nullable=False)
    status = Column(String, default="registered")  # registered, completed, won
    result = Column(String, nullable=True)
    registered_at = Column(DateTime, default=datetime.utcnow)

class Mentor(Base):
    __tablename__ = "mentors"
    
    id = Column(String, primary_key=True, index=True)
    user_id = Column(String, ForeignKey("users.id"), nullable=True)
    name = Column(String, nullable=False)
    title = Column(String, nullable=False)
    bio = Column(Text, nullable=True)
    expertise = Column(JSON, default=list)
    rating = Column(Float, default=5.0)
    mentees_count = Column(Integer, default=0)
    availability = Column(String, default="available")
    avatar = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

class MentorSession(Base):
    __tablename__ = "mentor_sessions"
    
    id = Column(String, primary_key=True, index=True)
    mentor_id = Column(String, ForeignKey("mentors.id"), nullable=False)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    scheduled_at = Column(DateTime, nullable=False)
    duration_minutes = Column(Integer, default=60)
    status = Column(String, default="scheduled")  # scheduled, completed, cancelled
    notes = Column(Text, nullable=True)

class Thread(Base):
    __tablename__ = "threads"
    
    id = Column(String, primary_key=True, index=True)
    author_id = Column(String, ForeignKey("users.id"), nullable=False)
    content = Column(Text, nullable=False)
    tags = Column(JSON, default=list)
    likes = Column(Integer, default=0)
    reposts = Column(Integer, default=0)
    is_question = Column(Boolean, default=False)
    parent_id = Column(String, ForeignKey("threads.id"), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    author = relationship("User")
    replies = relationship("Thread", backref="parent", remote_side=[id])

class Notification(Base):
    __tablename__ = "notifications"
    
    id = Column(String, primary_key=True, index=True)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    title = Column(String, nullable=False)
    message = Column(Text, nullable=False)
    type = Column(String, default="info")  # info, warning, success, deadline
    is_read = Column(Boolean, default=False)
    link = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    user = relationship("User", back_populates="notifications")

# ========================================
# DATABASE UTILITIES
# ========================================

def get_db():
    """Get database session"""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def init_db():
    """Initialize database tables"""
    Base.metadata.create_all(bind=engine)
    print("[OK] Database initialized")

def seed_db():
    """Seed database with sample data"""
    from uuid import uuid4
    from auth import get_password_hash
    
    db = SessionLocal()
    
    # Check if already seeded
    if db.query(User).first():
        print("Database already seeded")
        return
    
    # Create sample user
    user = User(
        id=str(uuid4()),
        email="john@example.com",
        hashed_password=get_password_hash("password123"),
        name="John Doe",
        role="student",
        gpa=3.75,
        year=3,
        institution="HCMUT",
        bio="🎯 Aspiring ML Engineer | 📚 Study Abroad 2025"
    )
    db.add(user)
    
    # Create sample courses
    courses = [
        # AI & ML
        Course(id=str(uuid4()), title="Harvard CS50's Introduction to AI with Python", provider="Harvard/edX", 
               instructor="Brian Yu", level="intermediate", rating=4.9, tags=["AI", "Python", "Computer Science"], 
               thumbnail="https://cs50.harvard.edu/ai/assets/ai-og.png",
               price=0.0, description="Learn the foundational concepts and algorithms of modern AI.",
               url="https://www.edx.org/learn/artificial-intelligence/harvard-university-cs50-s-introduction-to-artificial-intelligence-with-python"),
        
        Course(id=str(uuid4()), title="Elements of AI", provider="University of Helsinki",
               level="beginner", rating=4.8, tags=["AI", "Introduction"], 
               thumbnail="https://d3njjcbhbojbot.cloudfront.net/api/utilities/v1/imageproxy/https://s3.amazonaws.com/coursera-course-photos/f3/f12260655411e7ba25672727142b78/Elements-of-ai.png",
               price=0.0, description="A free online course for everyone who wants to learn what AI is.",
               url="https://www.elementsofai.com/"),
        
        Course(id=str(uuid4()), title="Generative AI for Everyone", provider="DeepLearning.AI",
               instructor="Andrew Ng", level="beginner", rating=4.9, tags=["Generative AI", "Google"], 
               thumbnail="https://www.deeplearning.ai/wp-content/uploads/2023/10/GAIFE-Social-Share-Image_1200x675.png",
               price=0.0, description="An introduction to generative AI and how it works.",
               url="https://www.coursera.org/learn/generative-ai-for-everyone"),

        # Computer Science
        Course(id=str(uuid4()), title="CS50's Introduction to Computer Science", provider="Harvard",
               instructor="David J. Malan", level="beginner", rating=5.0, tags=["CS", "Programming", "C", "Python"], 
               thumbnail="https://cs50.harvard.edu/x/assets/cs50-og.png",
               price=0.0, description="The most popular introduction to computer science.",
               url="https://www.edx.org/learn/computer-science/harvard-university-cs50-s-introduction-to-computer-science"),

        # IELTS / English
        Course(id=str(uuid4()), title="IELTS Preparation - All Skills", provider="IELTS Liz",
               level="all", rating=4.9, tags=["IELTS", "English", "Academic"], 
               thumbnail="https://ieltsliz.com/wp-content/uploads/ielts-liz-logo-new.png",
               price=0.0, description="Comprehensive IELTS preparation covering Speaking, Listening, Reading, and Writing.",
               url="https://ieltsliz.com/"),
        
        Course(id=str(uuid4()), title="English for Data Science and AI", provider="IBM",
               level="intermediate", rating=4.7, tags=["English", "Data Science", "AI"], 
               thumbnail="https://d3njjcbhbojbot.cloudfront.net/api/utilities/v1/imageproxy/https://s3.amazonaws.com/coursera-course-photos/f9/0c179c13be49b8a8b27f4c0a5b2b7b/Data-Science-English.png",
               price=0.0, description="Specialized English for technical professionals.",
               url="https://www.coursera.org/learn/english-for-data-science-ai"),
    ]
    for course in courses:
        db.add(course)
    
    # Create sample goal
    goal = Goal(
        id=str(uuid4()),
        user_id=user.id,
        title="Study Abroad - Computer Science",
        description="Master's degree at top US university",
        progress=45,
        priority="high",
        is_primary=True,
        milestones=[
            {"title": "Research universities", "completed": True},
            {"title": "Take GRE", "completed": True},
            {"title": "IELTS 7.5+", "completed": False}
        ]
    )
    db.add(goal)
    
    # Create sample competitions
    competitions = [
        Competition(id=str(uuid4()), title="VinGroup Science Challenge 2025",
                   description="AI/ML research competition for Vietnamese students", deadline=datetime(2025, 1, 15),
                   prize="$10,000", team_size="2-4", category="AI"),
        Competition(id=str(uuid4()), title="Google Code Jam 2025",
                   description="Annual algorithmic programming competition", deadline=datetime(2025, 1, 28),
                   prize="$15,000", team_size="Individual", category="Programming"),
        Competition(id=str(uuid4()), title="ICPC Asia Pacific Finals 2025",
                   description="World's oldest and most prestigious programming contest", deadline=datetime(2025, 2, 15),
                   prize="World Finals Ticket", team_size="3", category="Programming"),
        Competition(id=str(uuid4()), title="Microsoft Imagine Cup 2025",
                   description="Global student technology competition", deadline=datetime(2025, 3, 20),
                   prize="$100,000 + Azure Credits", team_size="1-4", category="Startup"),
        Competition(id=str(uuid4()), title="Kaggle Vietnamese Text Challenge",
                   description="Natural Language Processing for Vietnamese", deadline=datetime(2025, 4, 10),
                   prize="$5,000", team_size="Individual/Team", category="Data Science"),
        Competition(id=str(uuid4()), title="ACM Student Research Competition",
                   description="Present your research to a global audience", deadline=datetime(2025, 5, 12),
                   prize="Gold Medal + Publication", team_size="Individual", category="Research"),
    ]
    for comp in competitions:
        db.add(comp)
    
    db.commit()
    print("[OK] Database seeded with sample data")
    db.close()

if __name__ == "__main__":
    init_db()
    seed_db()
