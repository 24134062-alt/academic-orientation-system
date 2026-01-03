# AcadPath Backend API

## Quick Start

### 1. Install Dependencies
```bash
cd backend
pip install -r requirements.txt
```

### 2. Run Server
```bash
python main.py
```

Or with uvicorn:
```bash
uvicorn main:app --reload --port 8000
```

### 3. Access API
- API: http://localhost:8000
- Docs: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## API Endpoints

### Users
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/users/{user_id}` | Get user profile |
| GET | `/api/users/{user_id}/stats` | Get user statistics |
| GET | `/api/users/{user_id}/dashboard` | Get dashboard data |

### Goals
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/users/{user_id}/goals` | List user's goals |
| GET | `/api/goals/{goal_id}` | Get goal details |
| POST | `/api/goals` | Create new goal |
| PUT | `/api/goals/{goal_id}/progress` | Update progress |

### Courses
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/courses` | List all courses |
| GET | `/api/courses/{course_id}` | Get course details |
| GET | `/api/courses/featured` | Featured courses |
| GET | `/api/users/{user_id}/enrolled` | Enrolled courses |

### Competitions
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/competitions` | List competitions |
| GET | `/api/users/{user_id}/competitions` | User's competitions |

### Mentors
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/mentors` | List mentors |
| GET | `/api/users/{user_id}/mentors` | User's mentors |

### Threads (Network)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/threads` | List discussion threads |
| POST | `/api/threads` | Create new thread |

## Example Requests

```bash
# Get user profile
curl http://localhost:8000/api/users/user_1

# Get all courses
curl http://localhost:8000/api/courses

# Get competitions by category
curl http://localhost:8000/api/competitions?category=AI

# Get dashboard data
curl http://localhost:8000/api/users/user_1/dashboard
```
