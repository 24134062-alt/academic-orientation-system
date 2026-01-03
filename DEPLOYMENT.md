# 🚀 AcadPath Deployment Guide

Hướng dẫn deploy AcadPath lên internet **MIỄN PHÍ** với Railway (Backend) + Vercel (Frontend).

---

## 📋 Tổng quan

**Backend:** FastAPI + PostgreSQL/SQLite → **Railway** (hoặc Render)  
**Frontend:** HTML/CSS/JS → **Vercel**

**Chi phí:** $0 (Free tier)

---

## 🔧 Chuẩn bị

### 1. Tài khoản cần thiết
- ✅ [Railway.app](https://railway.app) - Deploy backend (Sign up với GitHub)
- ✅ [Vercel.com](https://vercel.com) - Deploy frontend (Sign up với GitHub)
- ✅ GitHub account - Để kết nối với Railway/Vercel

### 2. Push code lên GitHub

```bash
cd academic-orientation-system
git init
git add .
git commit -m "Initial commit - AcadPath"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/acadpath.git
git push -u origin main
```

---

## 🎯 PART 1: Deploy Backend (Railway)

### Step 1: Tạo Project trên Railway

1. Truy cập [railway.app/new](https://railway.app/new)
2. Click **"Deploy from GitHub repo"**
3. Chọn repository `acadpath`
4. Railway sẽ tự động detect là **Python project**

### Step 2: Cấu hình Environment Variables

Vào **Variables** tab, thêm các biến sau:

```env
# Database (Railway tự động tạo PostgreSQL, hoặc dùng SQLite)
DATABASE_URL=sqlite:///./data/acadpath.db

# JWT Secret
SECRET_KEY=your-super-secret-key-change-this-in-production-min-32-chars

# CORS
FRONTEND_URL=https://your-app.vercel.app

# Email (Optional - nếu muốn gửi email)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
SENDER_EMAIL=your-email@gmail.com
SENDER_NAME=AcadPath

# Environment
ENVIRONMENT=production
```

### Step 3: Cấu hình Build Settings

Railway tự động detect, nhưng để chắc:

**Root Directory:** `backend`

**Build Command:** (Railway tự động)
```bash
pip install -r requirements.txt
```

**Start Command:**
```bash
uvicorn main_v2:app --host 0.0.0.0 --port $PORT
```

### Step 4: Deploy

1. Click **"Deploy"**
2. Đợi ~2 phút
3. Railway sẽ tạo ra URL: `https://acadpath-production.up.railway.app`
4. **LƯU LẠI URL NÀY** - cần dùng cho frontend!

### Step 5: Test Backend

Truy cập: `https://YOUR-BACKEND-URL.railway.app/docs`

Bạn sẽ thấy Swagger UI với tất cả API endpoints.

---

## 🎨 PART 2: Deploy Frontend (Vercel)

### Step 1: Chuẩn bị Frontend

**Tạo file `frontend/vercel.json`** (đã có sẵn rồi):

```json
{
  "rewrites": [
    { "source": "/(.*)", "destination": "/$1" }
  ],
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        { "key": "X-Frame-Options", "value": "DENY" },
        { "key": "X-Content-Type-Options", "value": "nosniff" }
      ]
    }
  ]
}
```

### Step 2: Cập nhật API Base URL

**Sửa file `frontend/src/utils/api.js`:**

Tìm dòng:
```javascript
const API_BASE = 'http://localhost:8000/api';
```

Đổi thành:
```javascript
const API_BASE = 'https://YOUR-BACKEND-URL.railway.app/api';
```

**Hoặc dùng biến môi trường (khuyến nghị):**

```javascript
const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';
```

Commit và push:
```bash
git add .
git commit -m "Update API URL for production"
git push
```

### Step 3: Deploy lên Vercel

#### Option A: Via Vercel Dashboard (Dễ nhất)

1. Truy cập [vercel.com/new](https://vercel.com/new)
2. Click **"Import Git Repository"**
3. Chọn repo `acadpath`
4. **Root Directory:** Chọn `frontend`
5. **Framework Preset:** Other (hoặc Static Site)
6. Click **"Deploy"**

#### Option B: Via Vercel CLI

```bash
npm install -g vercel
cd frontend
vercel
```

Follow prompts:
- Project name: `acadpath`
- Directory: `./`
- Build command: (leave empty)
- Output directory: `./`

### Step 4: Cấu hình Environment Variables (Vercel)

Vào **Project Settings → Environment Variables**, thêm:

```
VITE_API_URL=https://YOUR-BACKEND-URL.railway.app/api
```

**Redeploy** để áp dụng:
```bash
vercel --prod
```

### Step 5: Vercel sẽ tạo URL

Ví dụ: `https://acadpath.vercel.app`

---

## 🔗 PART 3: Kết nối Backend ↔ Frontend

### 1. Cập nhật CORS trên Backend

Vào **Railway → Variables**, cập nhật:

```env
FRONTEND_URL=https://acadpath.vercel.app
```

Railway sẽ tự động redeploy.

### 2. Test toàn bộ flow

1. Mở `https://acadpath.vercel.app`
2. Click **Register** → Tạo tài khoản mới
3. Login → Vào dashboard
4. Browse courses → Xem recommendations
5. Create course → Test tạo khóa học

**Nếu gặp lỗi CORS:** Check lại `FRONTEND_URL` trong Railway variables.

---

## 🗄️ PART 4: Database (Optional - Nâng cao)

### Nếu muốn dùng PostgreSQL thay vì SQLite:

#### 1. Tạo PostgreSQL Database trên Railway

1. Vào Railway project
2. Click **"New" → "Database" → "PostgreSQL"**
3. Railway tự động tạo database + connection string

#### 2. Cập nhật DATABASE_URL

Railway tự động inject biến `DATABASE_URL`, không cần config thêm.

#### 3. Update requirements.txt

Thêm driver PostgreSQL:

```txt
psycopg2-binary
```

Commit và push → Railway tự động redeploy.

---

## 📧 PART 5: Email Service (Optional)

### Cấu hình Gmail SMTP

1. **Tạo App Password:**
   - Vào [Google Account → Security](https://myaccount.google.com/security)
   - Enable **2-Step Verification**
   - Tạo **App Password** → Chọn "Mail" → "Other"
   - Copy password (16 ký tự)

2. **Update Railway Variables:**

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=abcd efgh ijkl mnop
SENDER_EMAIL=your-email@gmail.com
SENDER_NAME=AcadPath System
```

3. **Test gửi email:**

Vào `/docs` → Test endpoint `/auth/register` → Check email inbox.

---

## 🎉 Hoàn tất!

**App của bạn đã LIVE trên internet:**

- 🌐 Frontend: `https://acadpath.vercel.app`
- 🔧 Backend API: `https://acadpath.railway.app`
- 📖 API Docs: `https://acadpath.railway.app/docs`

---

## 🐛 Troubleshooting

### Lỗi CORS
```
Access to fetch at ... has been blocked by CORS policy
```

**Fix:** Kiểm tra Railway variables → `FRONTEND_URL` phải khớp với Vercel URL.

### Lỗi 500 Internal Server Error

**Fix:** Check Railway logs:
```bash
railway logs
```

Thường do:
- Database connection failed
- Missing environment variables

### Frontend không kết nối được backend

**Fix:**
1. Check `frontend/src/utils/api.js` → `API_BASE` đúng URL chưa
2. Test backend trực tiếp: `https://YOUR-BACKEND-URL.railway.app/docs`
3. Check browser console (F12) → Network tab

### Database reset mỗi lần deploy

**Fix:** Railway SQLite sẽ reset. Nên dùng **PostgreSQL** cho production.

---

## 📝 Custom Domain (Optional)

### Vercel Custom Domain

1. Vào [Vercel Dashboard → Domains](https://vercel.com/dashboard)
2. Click **"Add Domain"**
3. Nhập domain (ví dụ: `acadpath.com`)
4. Follow hướng dẫn cập nhật DNS records

### Railway Custom Domain

1. Vào Railway Project → Settings → Domains
2. Click **"Generate Domain"** hoặc **"Custom Domain"**
3. Cập nhật DNS CNAME

---

## 🎯 Checklist Deploy

- [ ] Backend deployed trên Railway
- [ ] Frontend deployed trên Vercel
- [ ] Environment variables đã set đầy đủ
- [ ] CORS đã cấu hình đúng
- [ ] Test register/login flow
- [ ] Test create course
- [ ] Test recommendations
- [ ] (Optional) PostgreSQL database setup
- [ ] (Optional) Email service setup
- [ ] (Optional) Custom domain

---

**Chúc mừng! App của bạn đã online! 🎊**

Share link với bạn bè để test nhé:
`https://acadpath.vercel.app`
