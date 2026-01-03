from sqlalchemy.orm import Session
from database import SessionLocal, User as DBUser, init_db
from auth import get_password_hash
from uuid import uuid4

def fix_user():
    init_db()
    db = SessionLocal()
    
    # Check if user already exists
    existing = db.query(DBUser).filter(DBUser.email == "ntai56842@gmail.com").first()
    
    if existing:
        print(f"User {existing.email} already exists. Updating password...")
        existing.hashed_password = get_password_hash("12345678")
    else:
        print(f"Creating user ntai56842@gmail.com...")
        user = DBUser(
            id=str(uuid4()),
            email="ntai56842@gmail.com",
            hashed_password=get_password_hash("12345678"),
            name="nguyentantai",
            institution="HCM-UTE",
            year=3,
            role="student"
        )
        db.add(user)
    
    db.commit()
    db.close()
    print("Done! Password set to: 12345678")

if __name__ == "__main__":
    fix_user()
