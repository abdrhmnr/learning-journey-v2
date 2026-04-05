# 🚀 رحلة التعلم — Learning Journey App

تطبيق متكامل لتتبع رحلة التعلم مبني بـ **React + Node.js + SQLite**

---

## 📁 هيكل المشروع

```
learning-journey/
├── backend/                 ← Node.js + Express
│   ├── prisma/
│   │   └── schema.prisma   ← تعريف قاعدة البيانات
│   ├── src/
│   │   ├── index.js        ← نقطة البداية
│   │   ├── middleware/
│   │   │   └── auth.js     ← JWT middleware
│   │   ├── lib/
│   │   │   └── prisma.js   ← Prisma client
│   │   └── routes/
│   │       ├── auth.js
│   │       ├── plans.js
│   │       ├── tasks.js
│   │       ├── projects.js
│   │       ├── pomodoro.js
│   │       ├── journal.js
│   │       ├── flashcards.js
│   │       ├── habits.js
│   │       ├── youtube.js
│   │       ├── kanban.js
│   │       ├── stats.js
│   │       └── xp.js
│   ├── .env
│   └── package.json
│
└── frontend/                ← React + Vite + Tailwind
    ├── src/
    │   ├── components/
    │   │   └── layout/
    │   │       └── Layout.jsx
    │   ├── pages/
    │   │   ├── LoginPage.jsx
    │   │   ├── RegisterPage.jsx
    │   │   ├── DashboardPage.jsx
    │   │   ├── PlansPage.jsx
    │   │   ├── PlanDetailPage.jsx
    │   │   ├── ProjectsPage.jsx
    │   │   ├── PomodoroPage.jsx
    │   │   ├── JournalPage.jsx
    │   │   ├── FlashcardsPage.jsx
    │   │   ├── HabitsPage.jsx
    │   │   ├── YouTubePage.jsx
    │   │   ├── KanbanPage.jsx
    │   │   ├── StatsPage.jsx
    │   │   └── ProfilePage.jsx
    │   ├── store/
    │   │   └── authStore.js
    │   ├── lib/
    │   │   └── api.js
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    └── package.json
```

---

## ⚡ تشغيل المشروع (خطوة بخطوة)

### 1. تشغيل الـ Backend

```bash
# ادخل مجلد الـ backend
cd backend

# ثبّت المكتبات
npm install

# أنشئ قاعدة البيانات (مرة واحدة فقط)
npx prisma generate
npx prisma db push

# شغّل السيرفر
npm run dev
```

السيرفر سيعمل على: `http://localhost:3001`

### 2. تشغيل الـ Frontend

```bash
# في terminal جديد، ادخل مجلد الـ frontend
cd frontend

# ثبّت المكتبات
npm install

# شغّل التطبيق
npm run dev
```

التطبيق سيعمل على: `http://localhost:5173`

### 3. فتح التطبيق

افتح المتصفح على: **http://localhost:5173**

أنشئ حساباً جديداً وابدأ!

---

## 🔧 المتطلبات

- **Node.js** v18 أو أحدث
- **npm** v9 أو أحدث

تحقق من الإصدار:
```bash
node --version
npm --version
```

---

## 🗄️ قاعدة البيانات

التطبيق يستخدم **SQLite** محلياً (لا يحتاج تثبيت أي برنامج).

ملف البيانات: `backend/prisma/dev.db`

لفتح واجهة إدارة قاعدة البيانات:
```bash
cd backend
npx prisma studio
```
ستفتح على: `http://localhost:5555`

---

## 🌟 الميزات

| الميزة | الوصف |
|--------|-------|
| 🔐 **تسجيل دخول** | JWT Authentication مع streak يومي |
| 📚 **خطط التعلم** | إنشاء خطط مع مجموعات ومهام |
| ✅ **المهام** | أولويات + ملاحظات Markdown + روابط |
| 🛠️ **المشاريع** | تتبع المراحل بشكل بصري |
| 🍅 **بومودورو** | مؤقت مع إحصائيات |
| 📔 **اليوميات** | كتابة يومية بـ Markdown + مزاج |
| 🃏 **Flashcards** | مراجعة بأسلوب Spaced Repetition |
| 💪 **العادات** | تتبع العادات اليومية |
| 🎬 **YouTube** | تتبع الفيديوهات والكورسات |
| 📋 **Kanban** | لوحات Kanban للمهام |
| 📊 **الإحصائيات** | نظرة شاملة على التقدم |
| 🎮 **نظام XP** | مستويات وإنجازات |
| 🌙 **Dark Mode** | وضع داكن كامل |

---

## 🔑 ملف .env

```env
PORT=3001
JWT_SECRET=your_super_secret_key_change_this_in_production_min_32_chars
DATABASE_URL="file:./prisma/dev.db"
CLIENT_URL=http://localhost:5173
```

> **مهم:** غيّر `JWT_SECRET` قبل النشر!

---

## 🛠️ أوامر مفيدة

```bash
# إعادة ضبط قاعدة البيانات
cd backend
npx prisma db push --force-reset

# بناء الـ Frontend للإنتاج
cd frontend
npm run build

# فحص API مباشرة
curl http://localhost:3001/api/health
```

---

## 📡 API Endpoints

### Auth
| Method | Endpoint | الوصف |
|--------|----------|-------|
| POST | `/api/auth/register` | إنشاء حساب |
| POST | `/api/auth/login` | تسجيل دخول |
| GET  | `/api/auth/me` | بيانات المستخدم |
| PATCH | `/api/auth/profile` | تحديث الملف |
| PATCH | `/api/auth/password` | تغيير كلمة المرور |

### Plans
| Method | Endpoint | الوصف |
|--------|----------|-------|
| GET  | `/api/plans` | كل الخطط |
| POST | `/api/plans` | خطة جديدة |
| PUT  | `/api/plans/:id` | تعديل |
| DELETE | `/api/plans/:id` | حذف |
| POST | `/api/plans/:id/groups` | مجموعة جديدة |

### Tasks
| Method | Endpoint | الوصف |
|--------|----------|-------|
| POST | `/api/tasks` | مهمة جديدة |
| PUT  | `/api/tasks/:id` | تعديل |
| PATCH | `/api/tasks/:id/complete` | إتمام/إلغاء |
| DELETE | `/api/tasks/:id` | حذف |

_(وكذلك: projects, pomodoro, journal, flashcards, habits, youtube, kanban, stats, xp)_

---

## 🚀 النشر (للمستقبل)

لنشر التطبيق على الإنترنت:
- **Backend**: Railway, Render, Fly.io
- **Database**: PostgreSQL (غيّر `provider` في schema.prisma)
- **Frontend**: Vercel, Netlify

---

صُنع بـ ❤️ لمن يؤمن بأن التعلم رحلة لا نهاية لها
# learning-journey-v2
