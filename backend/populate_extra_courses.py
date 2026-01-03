import json
import sqlite3
import uuid

new_courses = [
    {
        "id": "2345fd01-10b3-44d2-893e-8ad8fe3f7b8b",
        "title": "CS50's Introduction to Programming with Python",
        "provider": "Harvard",
        "instructor": "David J. Malan",
        "description": "An introduction to programming using a language called Python.",
        "duration": "10 weeks",
        "level": "beginner",
        "rating": 5.0,
        "price": 0.0,
        "url": "https://www.edx.org/learn/python/harvard-university-cs50-s-introduction-to-programming-with-python",
        "tags": ["Python", "Programming", "CS50"]
    },
    {
        "id": "3456fd01-20b3-44d2-893e-8ad8fe3f7b8c",
        "title": "CS50's Introduction to Databases with SQL",
        "provider": "Harvard",
        "instructor": "Carter Zenke",
        "description": "This is CS50's introduction to databases with SQL, about how to model real-world entities and the relationships among them.",
        "duration": "7 weeks",
        "level": "beginner",
        "rating": 4.9,
        "price": 0.0,
        "url": "https://www.edx.org/learn/sql/harvard-university-cs50-s-introduction-to-databases-with-sql",
        "tags": ["SQL", "Databases", "CS50", "Data Modeling"]
    },
    {
        "id": "4567fd01-30b3-44d2-893e-8ad8fe3f7b8d",
        "title": "Python for Everybody Specialization",
        "provider": "University of Michigan",
        "instructor": "Charles Severance",
        "description": "This Specialization builds on the success of the Python for Everybody course and will introduce fundamental programming concepts.",
        "duration": "8 months",
        "level": "beginner",
        "rating": 4.8,
        "price": 0.0,
        "url": "https://www.coursera.org/specializations/python",
        "tags": ["Python", "Algorithms", "Data Structures"]
    },
    {
        "id": "5678fd01-40b3-44d2-893e-8ad8fe3f7b8e",
        "title": "Responsive Web Design Certification",
        "provider": "freeCodeCamp",
        "instructor": "Quincy Larson",
        "description": "In this Responsive Web Design Certification, you'll learn the languages that developers use to build webpages: HTML and CSS.",
        "duration": "300 hours",
        "level": "beginner",
        "rating": 5.0,
        "price": 0.0,
        "url": "https://www.freecodecamp.org/learn/2022/responsive-web-design/",
        "tags": ["HTML", "CSS", "Responsive Design", "Web Development"]
    },
    {
        "id": "6789fd01-50b3-44d2-893e-8ad8fe3f7b8f",
        "title": "JavaScript Algorithms and Data Structures",
        "provider": "freeCodeCamp",
        "instructor": "Quincy Larson",
        "description": "Learn the fundamentals of JavaScript including variables, arrays, objects, functions, and loops.",
        "duration": "300 hours",
        "level": "beginner",
        "rating": 4.9,
        "price": 0.0,
        "url": "https://www.freecodecamp.org/learn/javascript-algorithms-and-data-structures/",
        "tags": ["JavaScript", "Algorithms", "Data Structures"]
    },
    {
        "id": "7890fd01-60b3-44d2-893e-8ad8fe3f7b90",
        "title": "Data Science Fundamentals with Python and SQL",
        "provider": "IBM",
        "instructor": "IBM Skills Network",
        "description": "Build your data science skills with this introductory specialization.",
        "duration": "2 months",
        "level": "beginner",
        "rating": 4.7,
        "price": 0.0,
        "url": "https://www.coursera.org/specializations/ibm-data-science-fundamentals",
        "tags": ["Data Science", "Python", "SQL"]
    },
    {
        "id": "8901fd01-70b3-44d2-893e-8ad8fe3f7b91",
        "title": "Google Project Management",
        "provider": "Google",
        "instructor": "Google Career Certificates",
        "description": "Start your path to a career in project management. In this program, you\u2019ll learn in-demand skills.",
        "duration": "6 months",
        "level": "beginner",
        "rating": 4.8,
        "price": 0.0,
        "url": "https://www.coursera.org/professional-certificates/google-project-management",
        "tags": ["Project Management", "Agile", "Scrum"]
    },
    {
        "id": "9012fd01-80b3-44d2-893e-8ad8fe3f7b92",
        "title": "Introduction to Computer Science (CS101)",
        "provider": "Saylor Academy",
        "instructor": "Various",
        "description": "This course will provide you with an overview of the field of computer science.",
        "duration": "12 weeks",
        "level": "beginner",
        "rating": 4.5,
        "price": 0.0,
        "url": "https://learn.saylor.org/course/view.php?id=6",
        "tags": ["Computer Science", "Intro", "Free College Course"]
    },
    {
        "id": "0123fd01-90b3-44d2-893e-8ad8fe3f7b93",
        "title": "Full Stack Open",
        "provider": "University of Helsinki",
        "instructor": "Matti Luukkainen",
        "description": "Learn React, Redux, Node.js, MongoDB, GraphQL and TypeScript in one go!",
        "duration": "Self-paced",
        "level": "advanced",
        "rating": 5.0,
        "price": 0.0,
        "url": "https://fullstackopen.com/en/",
        "tags": ["React", "Node.js", "Full Stack", "Modern Web"]
    },
    {
        "id": "1234fd01-00b3-44d2-893e-8ad8fe3f7b94",
        "title": "Stanford: Databases",
        "provider": "Stanford Online",
        "instructor": "Jennifer Widom",
        "description": "A comprehensive introduction to relational databases and database management systems.",
        "duration": "Self-paced",
        "level": "intermediate",
        "rating": 4.9,
        "price": 0.0,
        "url": "https://online.stanford.edu/courses/soe-ydatabases-databases",
        "tags": ["Databases", "SQL", "Relational Design"]
    },
    {
        "id": "2345fd01-11b3-44d2-893e-8ad8fe3f7b95",
        "title": "Google Digital Marketing & E-commerce",
        "provider": "Google",
        "instructor": "Google Career Certificates",
        "description": "Get on the fast track to a career in digital marketing and e-commerce.",
        "duration": "6 months",
        "level": "beginner",
        "rating": 4.8,
        "price": 0.0,
        "url": "https://www.coursera.org/professional-certificates/google-digital-marketing-ecommerce",
        "tags": ["Digital Marketing", "E-commerce", "Social Media"]
    },
    {
        "id": "3456fd01-22b3-44d2-893e-8ad8fe3f7b96",
        "title": "Architecting with Google Compute Engine",
        "provider": "Google Cloud",
        "instructor": "Google Cloud Training",
        "description": "Learn about the infrastructure and platform services provided by Google Cloud Platform.",
        "duration": "4 weeks",
        "level": "intermediate",
        "rating": 4.7,
        "price": 0.0,
        "url": "https://www.coursera.org/specializations/gcp-architecture",
        "tags": ["Google Cloud", "Infrastructure", "Cloud Architecture"]
    }
]

# Path to files
json_path = 'C:/Users/DELL/research-diary-1/academic-orientation-system/frontend/data/courses.json'
db_path = 'C:/Users/DELL/research-diary-1/academic-orientation-system/backend/acadpath.db'

# 1. Update JSON
with open(json_path, 'r', encoding='utf-8') as f:
    existing_courses = json.load(f)

# Convert tags to strings in new courses for consistency with current format if needed
# Current format: "tags": "['Computer Science', 'Programming', 'C', 'Python', 'SQL']" (stringified list)
for course in new_courses:
    course['tags'] = str(course['tags'])

# Filter out duplicates just in case
existing_ids = {c['id'] for c in existing_courses}
for course in new_courses:
    if course['id'] not in existing_ids:
        existing_courses.append(course)

with open(json_path, 'w', encoding='utf-8') as f:
    json.dump(existing_courses, f, indent=2, ensure_ascii=False)

print(f"Updated JSON with {len(new_courses)} new courses.")

# 2. Update SQLite Database
conn = sqlite3.connect(db_path)
cursor = conn.cursor()

count_added = 0
for course in new_courses:
    # Check if exists
    cursor.execute("SELECT id FROM courses WHERE id = ?", (course['id'],))
    if not cursor.fetchone():
        cursor.execute("""
            INSERT INTO courses (id, title, provider, instructor, description, duration, level, rating, price, url, tags)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            course['id'], course['title'], course['provider'], course['instructor'],
            course['description'], course['duration'], course['level'], course['rating'],
            course['price'], course['url'], course['tags']
        ))
        count_added += 1

conn.commit()
conn.close()

print(f"Added {count_added} new courses to SQLite database.")
