# 📋 PROPOSAL: HỆ THỐNG ĐỊNH HƯỚNG HỌC THUẬT & NGHỀ NGHIỆP

**Ngày tạo:** 30/12/2025  
**Phiên bản:** 1.0

---

## 1. VẤN ĐỀ CỐT LÕI

### 1.1 Đối tượng mục tiêu
- Học sinh lớp 12
- Sinh viên năm 1 – năm 3

### 1.2 Vấn đề chung
| Vấn đề | Mô tả |
|--------|-------|
| Thiếu định hướng | Chọn ngành/học ngành thiếu định hướng dài hạn |
| Học mà không hiểu | Học nhiều nhưng không hiểu ứng dụng, không biết phục vụ mục tiêu nào |
| Thiếu phương án B | Không biết nếu thất bại ở phương án A thì còn lựa chọn nào khác |

> **👉 Kết luận:** Thiếu một hệ thống "bản đồ học thuật – nghề nghiệp" cá nhân hóa

---

## 2. VISION & MISSION

### Vision
Xây dựng **hệ sinh thái định hướng học thuật toàn diện** giúp người học đạt được mục tiêu học tập và nghề nghiệp.

### Mission
- Giúp xác định mục tiêu rõ ràng
- Vẽ con đường đi đến mục tiêu
- Cung cấp nhiều nhánh thay thế
- Hướng dẫn cụ thể: học môn gì, làm project gì, tham gia hoạt động nào

---

## 3. 4 KHỐI CHỨC NĂNG CHÍNH

### 3.1 KHỐI 1: MẠNG XÃ HỘI HỌC THUẬT

**Chức năng chính:**
- ✅ Hồ sơ học thuật cá nhân
- ✅ Chia sẻ lộ trình học, kinh nghiệm môn học, góc học tập
- ✅ Kết nối Mentor, Giảng viên, người cùng mục tiêu

**Vai trò:** Cộng đồng – Động lực – Chia sẻ định hướng

---

### 3.2 KHỐI 2: ĐỊNH HƯỚNG HỌC THUẬT (CORE - TRÁI TIM)

#### a. Nhập mục tiêu
```
Ví dụ mục tiêu:
├── Xin học bổng du học
├── Làm nghiên cứu
├── Làm việc tại công ty X
└── Thi học thuật / kỹ thuật
```

#### b. Phân rã mục tiêu thành điều kiện
```
Ví dụ: Xin học bổng
├── GPA ≥ 3.5
├── Research experience
├── Personal Project
├── Thesis/Capstone
├── Thư giới thiệu
└── Ngoại ngữ (IELTS 7.0+)
```

#### c. Decision Tree (Cây Định Hướng)

```
                    [MỤC TIÊU: Du học]
                           │
           ┌───────────────┼───────────────┐
           │               │               │
      [GPA cao]      [GPA trung bình]  [GPA thấp]
           │               │               │
           │               │               │
   ┌───────┴───────┐       │       ┌───────┴───────┐
   │               │       │       │               │
[Con đường        │   [Tăng          [Cuộc thi    [Project
 lý tưởng]        │    Research]      học thuật]   chuyên sâu]
```

> **👉 Đây là logic trung tâm của toàn hệ thống**

---

### 3.3 KHỐI 3: HỌC TẬP, FOLDER & QUẢN LÝ THỜI GIAN

#### Folder học tập tự động
```
/Goal_DuHoc/
├── Semester_1/
│   ├── Math_101/
│   │   ├── Videos/
│   │   ├── Documents/
│   │   ├── Assignments/
│   │   └── Projects/
│   └── English/
├── Research/
│   ├── Papers/
│   └── Notes/
└── Competitions/
```

#### Quản lý thời gian
- **Input:** Lịch học, lịch làm, thời gian rảnh
- **Output:** 
  - Xếp lịch học linh hoạt
  - Nhắc bài tập, giữa kỳ, cuối kỳ
  - Kết nối Google Calendar

---

### 3.4 KHỐI 4: PROJECT, CUỘC THI & TRẢI NGHIỆM

#### 4.1 Project Workspace
- Code repository
- Documentation
- Research notes
- Gắn với môn học, mục tiêu, research

#### 4.2 Hệ thống đề xuất cuộc thi

**Phân loại:**
| Tiêu chí | Ví dụ |
|----------|-------|
| Phạm vi | Trong nước, Quốc tế |
| Trạng thái | Sắp mở, Đang diễn ra, Sắp deadline |
| Ngành học | CNTT, Kinh tế, Y khoa... |
| Trình độ | THPT, Đại học, Cao học |
| Mục tiêu | Research, Học bổng, CV nghề nghiệp |

**Logic đề xuất (gắn với định hướng):**
```
Người dùng: GPA thấp + Mục tiêu: Du học
                    │
                    ▼
Hệ thống đề xuất:
├── Academic Competition (bù GPA)
├── Research Challenge (tăng research)
└── Hackathon học thuật (project experience)
```

> **👉 Cuộc thi = cách bù hồ sơ học thuật, không phải hoạt động rời rạc**

---

## 4. KHÓA HỌC ONLINE & KIẾM TIỀN

### 4.1 Khóa học

- **Không đại trà** – là thành phần trong lộ trình học thuật
- Được đề xuất dựa trên mục tiêu và khoảng thiếu hụt

### 4.2 Xác thực giảng viên (BẮT BUỘC)

| Yêu cầu | Mô tả |
|---------|-------|
| Trình độ học vấn | Bằng cấp được xác minh |
| Công trình nghiên cứu | Publications |
| Nơi công tác | Trường/Công ty |
| Email học thuật | Email .edu hoặc corporate |

> Chỉ **Verified Instructor** mới được mở khóa học, mentor, xuất hiện trong recommendation

### 4.3 Mô hình kiếm tiền

1. **Revenue Share:** Chia sẻ doanh thu khóa học (70/30)
2. **Premium Package:** Gói subscription cho sinh viên
3. **Mentor 1-1:** Booking mentor sessions
4. **B2B:** Hợp tác trường, lab, công ty

---

## 5. KIẾN TRÚC HỆ THỐNG

```
┌─────────────────────────────────────────────────────────────┐
│                        FRONTEND                              │
├──────────┬──────────┬──────────┬──────────┬────────────────┤
│Dashboard │ Roadmap  │ Folders  │ Courses  │ Competitions   │
└────┬─────┴────┬─────┴────┬─────┴────┬─────┴───────┬────────┘
     │          │          │          │             │
┌────▼──────────▼──────────▼──────────▼─────────────▼────────┐
│                        BACKEND                              │
├───────────┬───────────┬───────────┬───────────┬────────────┤
│ Academic  │  Course   │Competition│Verification│Recommendation│
│  Engine   │  Engine   │  Engine   │  Service  │   System    │
└─────┬─────┴─────┬─────┴─────┬─────┴─────┬─────┴──────┬─────┘
      │           │           │           │            │
┌─────▼───────────▼───────────▼───────────▼────────────▼─────┐
│                         DATA LAYER                          │
├───────────┬───────────┬───────────┬───────────┬────────────┤
│ Academic  │  Course   │Competition│University/│  Project   │
│Knowledge  │    DB     │    DB     │Professor  │  Storage   │
│   Base    │           │           │    DB     │            │
└───────────┴───────────┴───────────┴───────────┴────────────┘
```

---

## 6. LỘ TRÌNH TRIỂN KHAI

### Giai đoạn 1 – MVP (2-3 tháng)
- [ ] Nhập mục tiêu
- [ ] Decision Tree cơ bản
- [ ] Folder học tập tự động
- [ ] Đề xuất cuộc thi + project
- [ ] ~~Mạng xã hội~~ (Phase 3)

### Giai đoạn 2 (2 tháng)
- [ ] Khóa học + Verified Instructor
- [ ] Lịch học & Calendar sync
- [ ] Email/Push notification

### Giai đoạn 3 (3 tháng)
- [ ] Cộng đồng & Social features
- [ ] Mentor matching
- [ ] Workspace nâng cao

---

## 7. MVP - 5 CHỨC NĂNG SỐNG CÒN

1. **🎯 Goal Setting** – Nhập và lưu mục tiêu học thuật
2. **🌳 Decision Tree** – Vẽ lộ trình với các nhánh thay thế
3. **📁 Smart Folders** – Tự động tạo cấu trúc folder từ mục tiêu
4. **🏆 Competition Recommender** – Đề xuất cuộc thi phù hợp
5. **📊 Progress Tracker** – Theo dõi tiến độ % hoàn thành

---

## 8. CÂU ĐINH

> **"Đây không phải nền tảng học online. Mà là hệ thống giúp người học biết mình thiếu gì, nên làm gì tiếp theo để đến được mục tiêu."**

---

## 9. NEXT STEPS

- [ ] Thiết kế Database Schema
- [ ] Wireframe UI/UX
- [ ] Prototype Decision Tree engine
- [ ] Xây dựng Competition database
- [ ] User testing với 10 sinh viên

---

**Người lập:** _________________  
**Ngày duyệt:** _________________
