# AcadPath - Academic Orientation System

AcadPath is a comprehensive platform designed to help students navigate their academic journey, set meaningful goals, and access high-quality learning resources.

## 🌟 Features

- **Personalized Orientation**: Set academic goals and visualize your success path with an interactive roadmap.
- **Dynamic Learning Hub**: Access 40+ elite free courses from Harvard, MIT, Google, and more.
- **Course Builder**: Create and host your own curriculum with modules and lessons.
- **Progress Tracking**: Monitor your learning progress and mark lessons as completed.
- **Community Feed**: Connect with peers, join study groups, and participate in discussions.
- **Project Showcase**: Track and display your academic projects and research.

## 🚀 Quick Start

### Backend (FastAPI)
1. Navigate to the `backend/` directory.
2. Install dependencies: `pip install -r requirements.txt`
3. Initialize the database: `python database.py`
4. Start the server: `python main_v2.py`
   - API will be available at: `http://localhost:8000`
   - Documentation: `http://localhost:8000/docs`

### Frontend (Vanilla HTML/JS/CSS)
1. Open `frontend/index.html` in your browser.
2. (Optional) Use a local server like Live Server for the best experience.

## 🏗️ Architecture

- **Frontend**: Vanilla JS, HTML5, CSS3 with a modular utility structure.
- **Backend**: FastAPI, SQLAlchemy (SQLite by default).
- **Database**: Relational schema for Users, Goals, Courses, and Community Threads.

## ☁️ Deployment

- **Backend**: Ready for Railway, Heroku, or Render using the included `Procfile`.
- **Frontend**: Can be hosted on Vercel, Netlify, or GitHub Pages.
- **Important**: Remember to update the `API_BASE` in `frontend/src/utils/api.js` to your deployed backend URL.

## 📄 License
MIT License - Developed as part of Academic Orientation Research.
