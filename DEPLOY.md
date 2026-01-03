# AcadPath Deployment Guide

## 🚀 Quick Deploy

### Option 1: Railway (Backend)
Railway provides easy Python hosting with PostgreSQL.

1. **Push to GitHub** (if not already)
```bash
cd academic-orientation-system
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_USERNAME/acadpath.git
git push -u origin main
```

2. **Deploy to Railway**
- Go to [railway.app](https://railway.app)
- Click "New Project" → "Deploy from GitHub"
- Select your repository
- Add PostgreSQL database
- Set environment variables (from `.env.example`)

3. **Configure Environment**
```
DATABASE_URL=postgresql://...  (from Railway PostgreSQL)
SECRET_KEY=your-secret-key
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
```

---

### Option 2: Vercel (Frontend)

1. **Install Vercel CLI**
```bash
npm i -g vercel
```

2. **Deploy Frontend**
```bash
cd frontend
vercel
```

3. **Follow prompts** and your site will be live!

---

### Option 3: Docker (Self-hosted)

1. **Build Docker Image**
```bash
cd backend
docker build -t acadpath-api .
```

2. **Run Container**
```bash
docker run -d \
  -p 8000:8000 \
  -e DATABASE_URL=sqlite:///./data/acadpath.db \
  -e SECRET_KEY=your-secret-key \
  -v acadpath_data:/app/data \
  acadpath-api
```

---

## 📧 Email Configuration

### Gmail Setup
1. Go to [Google Account](https://myaccount.google.com)
2. Enable **2-Step Verification**
3. Go to **Security** → **App passwords**
4. Generate a new app password for "Mail"
5. Use this 16-character password in `SMTP_PASSWORD`

### SendGrid Setup (Recommended for production)
1. Create account at [sendgrid.com](https://sendgrid.com)
2. Get API key from Settings → API Keys
3. Configure:
```env
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_USER=apikey
SMTP_PASSWORD=your-sendgrid-api-key
```

---

## 🔐 Production Checklist

- [ ] Generate new SECRET_KEY
- [ ] Configure PostgreSQL database
- [ ] Set up SMTP for emails
- [ ] Enable HTTPS
- [ ] Update CORS origins
- [ ] Set ENVIRONMENT=production
- [ ] Configure domain name
- [ ] Set up monitoring (optional)

---

## 🔗 URLs After Deployment

| Service | URL |
|---------|-----|
| Frontend | https://acadpath.vercel.app |
| Backend API | https://acadpath-api.railway.app |
| API Docs | https://acadpath-api.railway.app/docs |
