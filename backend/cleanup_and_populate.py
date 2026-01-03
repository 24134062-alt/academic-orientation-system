# -*- coding: utf-8 -*-
"""
Script to clean database and populate with REAL free courses
Removes all fake/sample data and adds legitimate free courses from top platforms
"""

import sys
import io
# Fix Windows console encoding
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

import sqlite3
from datetime import datetime
from uuid import uuid4

def clear_all_data(conn):
    """Remove all existing data from all tables"""
    cursor = conn.cursor()
    
    # Get all tables
    cursor.execute("SELECT name FROM sqlite_master WHERE type='table'")
    tables = cursor.fetchall()
    
    print("🗑️  Clearing all data...")
    for table in tables:
        table_name = table[0]
        if table_name != 'sqlite_sequence':  # Skip SQLite internal table
            cursor.execute(f"DELETE FROM {table_name}")
            print(f"   Cleared: {table_name}")
    
    conn.commit()
    print("✅ Database cleaned!\n")

def add_real_free_courses(conn):
    """Add comprehensive list of REAL free courses"""
    cursor = conn.cursor()
    
    # Real free courses from top platforms
    courses = [
        # === HARVARD COURSES ===
        {
            "title": "CS50's Introduction to Computer Science",
            "provider": "Harvard",
            "instructor": "David J. Malan",
            "description": "An introduction to the intellectual enterprises of computer science and the art of programming.",
            "duration": "11 weeks",
            "level": "beginner",
            "rating": 5.0,
            "price": 0.0,
            "thumbnail": "https://cs50.harvard.edu/x/2024/assets/cs50-og.png",
            "url": "https://www.edx.org/learn/computer-science/harvard-university-cs50-s-introduction-to-computer-science",
            "tags": ["Computer Science", "Programming", "C", "Python", "SQL"]
        },
        {
            "title": "CS50's Introduction to AI with Python",
            "provider": "Harvard",
            "instructor": "Brian Yu",
            "description": "Learn to use machine learning in Python with this introductory course on artificial intelligence.",
            "duration": "7 weeks",
            "level": "intermediate",
            "rating": 4.9,
            "price": 0.0,
            "thumbnail": "https://cs50.harvard.edu/ai/2024/assets/ai-og.png",
            "url": "https://www.edx.org/learn/artificial-intelligence/harvard-university-cs50-s-introduction-to-artificial-intelligence-with-python",
            "tags": ["AI", "Machine Learning", "Python"]
        },
        {
            "title": "CS50's Web Programming with Python and JavaScript",
            "provider": "Harvard",
            "instructor": "Brian Yu",
            "description": "This course picks up where CS50 leaves off, diving more deeply into the design and implementation of web apps with Python, JavaScript, and SQL.",
            "duration": "12 weeks",
            "level": "intermediate",
            "rating": 4.8,
            "price": 0.0,
            "url": "https://www.edx.org/learn/web-development/harvard-university-cs50-s-web-programming-with-python-and-javascript",
            "tags": ["Web Development", "Django", "React", "SQL"]
        },
        
        # === MIT COURSES ===
        {
            "title": "Introduction to Computer Science and Programming Using Python",
            "provider": "MIT",
            "instructor": "John Guttag",
            "description": "An introduction to computer science as a tool to solve real-world analytical problems using Python 3.5.",
            "duration": "9 weeks",
            "level": "beginner",
            "rating": 4.7,
            "price": 0.0,
            "url": "https://www.edx.org/learn/computer-science/massachusetts-institute-of-technology-introduction-to-computer-science-and-programming-using-python",
            "tags": ["Python", "Computer Science", "Algorithms"]
        },
        {
            "title": "Introduction to Computational Thinking and Data Science",
            "provider": "MIT",
            "instructor": "John Guttag",
            "description": "Learn how to use computation to accomplish goals and provide insight into the process behind data science.",
            "duration": "9 weeks",
            "level": "intermediate",
            "rating": 4.6,
            "price": 0.0,
            "url": "https://www.edx.org/learn/data-science/massachusetts-institute-of-technology-introduction-to-computational-thinking-and-data-science",
            "tags": ["Data Science", "Python", "Statistics"]
        },
        
        # === GOOGLE COURSES ===
        {
            "title": "Google IT Support Professional Certificate",
            "provider": "Google",
            "instructor": "Google Career Certificates",
            "description": "Your path to a career in IT. No degree or experience required.",
            "duration": "6 months",
            "level": "beginner",
            "rating": 4.8,
            "price": 0.0,
            "url": "https://www.coursera.org/professional-certificates/google-it-support",
            "tags": ["IT Support", "Networking", "Security"]
        },
        {
            "title": "Foundations of Cybersecurity",
            "provider": "Google",
            "instructor": "Google Career Certificates",
            "description": "Explore the cybersecurity profession, including significant events that led to the development of the cybersecurity field.",
            "duration": "3 weeks",
            "level": "beginner",
            "rating": 4.9,
            "price": 0.0,
            "url": "https://www.coursera.org/learn/foundations-of-cybersecurity",
            "tags": ["Cybersecurity", "Security", "IT"]
        },
        {
            "title": "Google Data Analytics Professional Certificate",
            "provider": "Google",
            "instructor": "Google Career Certificates",
            "description": "Your path to a career in data analytics. No degree or experience required.",
            "duration": "6 months",
            "level": "beginner",
            "rating": 4.8,
            "price": 0.0,
            "url": "https://www.coursera.org/professional-certificates/google-data-analytics",
            "tags": ["Data Analytics", "SQL", "Tableau", "R"]
        },
        
        # === DEEPLEARNING.AI COURSES ===
        {
            "title": "Machine Learning Specialization",
            "provider": "DeepLearning.AI",
            "instructor": "Andrew Ng",
            "description": "The Machine Learning Specialization is a foundational online program created in collaboration between DeepLearning.AI and Stanford Online.",
            "duration": "3 months",
            "level": "intermediate",
            "rating": 4.9,
            "price": 0.0,
            "url": "https://www.coursera.org/specializations/machine-learning-introduction",
            "tags": ["Machine Learning", "AI", "Python"]
        },
        {
            "title": "Deep Learning Specialization",
            "provider": "DeepLearning.AI",
            "instructor": "Andrew Ng",
            "description": "Become a Machine Learning expert. Master the fundamentals of deep learning.",
            "duration": "5 months",
            "level": "intermediate",
            "rating": 4.9,
            "price": 0.0,
            "url": "https://www.coursera.org/specializations/deep-learning",
            "tags": ["Deep Learning", "Neural Networks", "TensorFlow"]
        },
        {
            "title": "Generative AI for Everyone",
            "provider": "DeepLearning.AI",
            "instructor": "Andrew Ng",
            "description": "Generative AI is a type of artificial intelligence that can create new content, such as text, images, or music.",
            "duration": "4 hours",
            "level": "beginner",
            "rating": 4.8,
            "price": 0.0,
            "url": "https://www.coursera.org/learn/generative-ai-for-everyone",
            "tags": ["Generative AI", "ChatGPT", "AI"]
        },
        
        # === META/FACEBOOK COURSES ===
        {
            "title": "Meta Front-End Developer Professional Certificate",
            "provider": "Meta",
            "instructor": "Meta Staff",
            "description": "Launch your career as a front-end developer. Build job-ready skills for an in-demand career.",
            "duration": "7 months",
            "level": "beginner",
            "rating": 4.7,
            "price": 0.0,
            "url": "https://www.coursera.org/professional-certificates/meta-front-end-developer",
            "tags": ["React", "JavaScript", "HTML", "CSS"]
        },
        {
            "title": "Meta Back-End Developer Professional Certificate",
            "provider": "Meta",
            "instructor": "Meta Staff",
            "description": "Launch your career as a back-end developer. Build job-ready skills for an in-demand career.",
            "duration": "8 months",
            "level": "beginner",
            "rating": 4.7,
            "price": 0.0,
            "url": "https://www.coursera.org/professional-certificates/meta-back-end-developer",
            "tags": ["Python", "Django", "APIs", "Databases"]
        },
        
        # === MICROSOFT COURSES ===
        {
            "title": "Introduction to Python: Absolute Beginner",
            "provider": "Microsoft",
            "instructor": "Microsoft",
            "description": "Learn Python basics, starting from scratch with no prior programming experience required.",
            "duration": "4 weeks",
            "level": "beginner",
            "rating": 4.6,
            "price": 0.0,
            "url": "https://www.edx.org/learn/python/microsoft-introduction-to-python-absolute-beginner",
            "tags": ["Python", "Programming", "Beginner"]
        },
        {
            "title": "Introduction to Artificial Intelligence (AI)",
            "provider": "Microsoft",
            "instructor": "Microsoft",
            "description": "Learn what Artificial Intelligence (AI) is, get to know common algorithms, and explore ethical considerations.",
            "duration": "4 weeks",
            "level": "beginner",
            "rating": 4.5,
            "price": 0.0,
            "url": "https://www.edx.org/learn/artificial-intelligence/microsoft-introduction-to-artificial-intelligence-ai",
            "tags": ["AI", "Machine Learning", "Ethics"]
        },
        
        # === IBM COURSES ===
        {
            "title": "IBM Data Science Professional Certificate",
            "provider": "IBM",
            "instructor": "IBM Skills Network",
            "description": "Kickstart your career in data science. Master the most up-to-date practical skills and knowledge.",
            "duration": "3 months",
            "level": "beginner",
            "rating": 4.6,
            "price": 0.0,
            "url": "https://www.coursera.org/professional-certificates/ibm-data-science",
            "tags": ["Data Science", "Python", "SQL", "Machine Learning"]
        },
        {
            "title": "IBM Full Stack Software Developer Professional Certificate",
            "provider": "IBM",
            "instructor": "IBM Skills Network",
            "description": "Prepare for a career in application development. Develop job-ready skills for front-end and back-end development.",
            "duration": "4 months",
            "level": "beginner",
            "rating": 4.5,
            "price": 0.0,
            "url": "https://www.coursera.org/professional-certificates/ibm-full-stack-cloud-developer",
            "tags": ["Full Stack", "JavaScript", "React", "Node.js"]
        },
        
        # === LANGUAGE LEARNING ===
        {
            "title": "IELTS Preparation",
            "provider": "IELTS Liz",
            "instructor": "Liz",
            "description": "Free IELTS preparation website with over 1000 pages of tips, lessons, videos and practice tests.",
            "duration": "Self-paced",
            "level": "all",
            "rating": 4.8,
            "price": 0.0,
            "url": "https://ieltsliz.com/",
            "tags": ["IELTS", "English", "Test Prep"]
        },
        {
            "title": "English for Career Development",
            "provider": "University of Pennsylvania",
            "instructor": "University of Pennsylvania",
            "description": "The first course of the Learn English: Intermediate specialization, designed to help you prepare for the next step in your career.",
            "duration": "5 weeks",
            "level": "intermediate",
            "rating": 4.7,
            "price": 0.0,
            "url": "https://www.coursera.org/learn/careerdevelopment",
            "tags": ["English", "Career", "Communication"]
        },
        
        # === DESIGN & CREATIVITY ===
        {
            "title": "Graphic Design Specialization",
            "provider": "CalArts",
            "instructor": "California Institute of the Arts",
            "description": "Graphic design is all around us! This Specialization covers the fundamentals of design.",
            "duration": "6 months",
            "level": "beginner",
            "rating": 4.7,
            "price": 0.0,
            "url": "https://www.coursera.org/specializations/graphic-design",
            "tags": ["Graphic Design", "Adobe", "Creativity"]
        },
        {
            "title": "UI / UX Design Specialization",
            "provider": "CalArts",
            "instructor": "California Institute of the Arts",
            "description": "Integrate UX Design principles into your design practice with this UI/UX Design Specialization.",
            "duration": "6 months",
            "level": "beginner",
            "rating": 4.6,
            "price": 0.0,
            "url": "https://www.coursera.org/specializations/ui-ux-design",
            "tags": ["UI", "UX", "Design", "Figma"]
        },
        
        # === BUSINESS & ENTREPRENEURSHIP ===
        {
            "title": "Entrepreneurship: Launching your Start-Up",
            "provider": "University of Pennsylvania",
            "instructor": "Wharton School",
            "description": "This specialization is designed to help you conceive, design, launch, and grow your own start-up.",
            "duration": "4 months",
            "level": "beginner",
            "rating": 4.6,
            "price": 0.0,
            "url": "https://www.coursera.org/specializations/wharton-entrepreneurship",
            "tags": ["Entrepreneurship", "Startup", "Business"]
        },
        
        # === EMERGING TECHNOLOGIES ===
        {
            "title": "Blockchain Basics",
            "provider": "University at Buffalo",
            "instructor": "Bina Ramamurthy",
            "description": "This course provides a broad overview of blockchain technology.",
            "duration": "4 weeks",
            "level": "beginner",
            "rating": 4.6,
            "price": 0.0,
            "url": "https://www.coursera.org/learn/blockchain-basics",
            "tags": ["Blockchain", "Cryptocurrency", "Technology"]
        },
        {
            "title": "Introduction to Cloud Computing",
            "provider": "IBM",
            "instructor": "IBM",
            "description": "Define cloud computing and explain its essential characteristics, history, emerging trends, and the business case for cloud.",
            "duration": "3 weeks",
            "level": "beginner",
            "rating": 4.7,
            "price": 0.0,
            "url": "https://www.coursera.org/learn/introduction-to-cloud",
            "tags": ["Cloud Computing", "AWS", "Azure"]
        },
        
        # === SPECIALIZED VIETNAMESE CONTENT ===
        {
            "title": "Elements of AI",
            "provider": "University of Helsinki",
            "instructor": "Reaktor & University of Helsinki",
            "description": "A free online course for everyone interested in learning what AI is, what is possible (and not possible) with AI.",
            "duration": "6 weeks",
            "level": "beginner",
            "rating": 4.8,
            "price": 0.0,
            "url": "https://www.elementsofai.com/",
            "tags": ["AI", "Introduction", "Free"]
        },
        {
            "title": "The Science of Well-Being",
            "provider": "Yale University",
            "instructor": "Laurie Santos",
            "description": "In this course you will engage in a series of challenges designed to increase your own happiness.",
            "duration": "19 hours",
            "level": "beginner",
            "rating": 4.9,
            "price": 0.0,
            "url": "https://www.coursera.org/learn/the-science-of-well-being",
            "tags": ["Psychology", "Happiness", "Self-Improvement"]
        },
        {
            "title": "Learning How to Learn",
            "provider": "Deep Teaching Solutions",
            "instructor": "Dr. Barbara Oakley",
            "description": "Learn how to learn using powerful mental tools to help you master tough subjects.",
            "duration": "4 weeks",
            "level": "beginner",
            "rating": 4.8,
            "price": 0.0,
            "url": "https://www.coursera.org/learn/learning-how-to-learn",
            "tags": ["Learning", "Study Skills", "Memory"]
        },
        {
            "title": "Introduction to Programming with Python and Java",
            "provider": "University of Pennsylvania",
            "instructor": "University of Pennsylvania",
            "description": "This Specialization starts out by teaching basic concepts in Python and ramps up to more complex subjects.",
            "duration": "7 months",
            "level": "beginner",
            "rating": 4.5,
            "price": 0.0,
            "url": "https://www.coursera.org/specializations/intro-programming",
            "tags": ["Python", "Java", "Programming"]
        }
    ]
    
    print(f"📚 Adding {len(courses)} REAL free courses...")
    
    for course in courses:
        course_id = str(uuid4())
        cursor.execute("""
            INSERT INTO courses (
                id, title, provider, instructor, description, duration, level, 
                rating, enrolled_count, price, thumbnail, url, tags, is_featured, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            course_id,
            course["title"],
            course["provider"],
            course.get("instructor", "Various"),
            course.get("description", ""),
            course.get("duration", "Self-paced"),
            course.get("level", "beginner"),
            course.get("rating", 4.5),
            0,  # enrolled_count
            course.get("price", 0.0),
            course.get("thumbnail", ""),
            course.get("url", ""),
            str(course.get("tags", [])),
            False,  # is_featured
            datetime.utcnow()
        ))
        print(f"   ✅ {course['title']} ({course['provider']})")
    
    conn.commit()
    print(f"\n🎉 Successfully added {len(courses)} real free courses!")

def main():
    """Main function to clean and populate database"""
    db_path = 'acadpath.db'
    
    print("\n" + "="*60)
    print("🧹 DATABASE CLEANUP & REAL DATA POPULATION")
    print("="*60 + "\n")
    
    try:
        conn = sqlite3.connect(db_path)
        
        # Step 1: Clear all existing data
        clear_all_data(conn)
        
        # Step 2: Add real free courses
        add_real_free_courses(conn)
        
        # Verify
        cursor = conn.cursor()
        cursor.execute("SELECT COUNT(*) FROM courses")
        count = cursor.fetchone()[0]
        
        print("\n" + "="*60)
        print(f"✅ COMPLETE! Database now has {count} REAL free courses")
        print("="*60 + "\n")
        
        conn.close()
        
    except Exception as e:
        print(f"❌ Error: {e}")
        return 1
    
    return 0

if __name__ == "__main__":
    exit(main())
