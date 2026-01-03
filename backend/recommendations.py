# backend/recommendations.py - Simple Recommendation Engine

from typing import List, Dict
from database import SessionLocal, User, Goal, Competition, Course
from sqlalchemy.orm import Session

def calculate_match_score(user: User, competition: Competition, user_goals: List[Goal]) -> float:
    """
    Calculate match score between user and competition (0-100)
    Based on: tags, level, goals
    """
    score = 0.0
    
    # 1. Tag matching (40 points)
    user_tags = set()
    for goal in user_goals:
        if goal.tags:
            user_tags.update([tag.lower() for tag in goal.tags])
    
    comp_category = competition.category.lower() if competition.category else ""
    if comp_category in user_tags or any(tag in comp_category for tag in user_tags):
        score += 40
    elif any(keyword in comp_category for keyword in ['programming', 'ai', 'ml', 'data']):
        # Partial match
        score += 20
    
    # 2. Level matching based on GPA (30 points)
    if user.gpa:
        if user.gpa >= 3.5:
            # High achiever → recommend challenging competitions
            if 'world' in competition.title.lower() or 'international' in competition.title.lower():
                score += 30
            else:
                score += 15
        elif user.gpa >= 3.0:
            # Mid-level → balanced
            score += 20
        else:
            # Lower GPA → beginner-friendly
            if 'beginner' in competition.description.lower():
                score += 25
            else:
                score += 10
    
    # 3. Year matching (20 points)
    if user.year:
        if user.year >= 3:
            # Senior students → research, advanced competitions
            if any(keyword in competition.title.lower() for keyword in ['research', 'thesis', 'acm', 'icpc']):
                score += 20
        else:
            # Junior students → learning competitions
            if any(keyword in competition.title.lower() for keyword in ['beginner', 'student', 'hackathon']):
                score += 20
    
    # 4. Prize matching (10 points)
    # Higher prizes for ambitious users
    if user.gpa and user.gpa >= 3.7:
        if '$' in competition.prize and any(char.isdigit() for char in competition.prize):
            score += 10
    
    return min(score, 100)  # Cap at 100

def get_recommended_competitions(user_id: str, limit: int = 6) -> List[Dict]:
    """
    Get personalized competition recommendations for a user
    """
    db = SessionLocal()
    
    try:
        user = db.query(User).filter(User.id == user_id).first()
        if not user:
            return []
        
        # Get user goals for context
        user_goals = db.query(Goal).filter(Goal.user_id == user_id).all()
        
        # Get all competitions
        competitions = db.query(Competition).all()
        
        # Calculate scores
        scored_comps = []
        for comp in competitions:
            score = calculate_match_score(user, comp, user_goals)
            scored_comps.append({
                'competition': comp,
                'match_score': round(score, 1)
            })
        
        # Sort by score
        scored_comps.sort(key=lambda x: x['match_score'], reverse=True)
        
        # Return top N
        results = []
        for item in scored_comps[:limit]:
            comp = item['competition']
            results.append({
                'id': comp.id,
                'title': comp.title,
                'description': comp.description,
                'category': comp.category,
                'prize': comp.prize,
                'deadline': comp.deadline.isoformat() if comp.deadline else None,
                'team_size': comp.team_size,
                'match_score': item['match_score']
            })
        
        return results
        
    finally:
        db.close()

def get_recommended_courses(user_id: str, limit: int = 6) -> List[Dict]:
    """
    Get personalized course recommendations for a user
    """
    db = SessionLocal()
    
    try:
        user = db.query(User).filter(User.id == user_id).first()
        if not user:
            return []
        
        user_goals = db.query(Goal).filter(Goal.user_id == user_id).all()
        user_tags = set()
        for goal in user_goals:
            if goal.tags:
                user_tags.update([tag.lower() for tag in goal.tags])
        
        courses = db.query(Course).all()
        
        scored_courses = []
        for course in courses:
            score = 0.0
            
            # Tag matching
            if course.tags:
                course_tags = [tag.lower() for tag in course.tags]
                common_tags = set(course_tags).intersection(user_tags)
                score += len(common_tags) * 30
            
            # Level matching
            if user.year:
                if user.year <= 2 and course.level == 'beginner':
                    score += 20
                elif user.year >= 3 and course.level in ['intermediate', 'advanced']:
                    score += 20
            
            scored_courses.append({
                'course': course,
                'match_score': min(score, 100)
            })
        
        scored_courses.sort(key=lambda x: x['match_score'], reverse=True)
        
        results = []
        for item in scored_courses[:limit]:
            c = item['course']
            results.append({
                'id': c.id,
                'title': c.title,
                'provider': c.provider,
                'level': c.level,
                'rating': c.rating,
                'price': c.price,
                'url': c.url,
                'thumbnail': c.thumbnail,
                'tags': c.tags or [],
                'match_score': round(item['match_score'], 1)
            })
        
        return results
        
    finally:
        db.close()
