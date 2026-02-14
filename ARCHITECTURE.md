# ESA Architecture Diagram

## Current Architecture (After Setup)

```
┌─────────────────────────────────────────────────────────────────┐
│                        BROWSER (Client)                         │
│                     http://localhost:5173                       │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │            React Frontend (Vite)                        │   │
│  │  - StudentDashboard.jsx                                 │   │
│  │  - CompanyDashboard.jsx                                 │   │
│  │  - Login/Register Pages                                 │   │
│  └──────────────┬──────────────────────────────────────────┘   │
│                 │                                               │
│                 │ HTTP/JSON Requests                            │
│                 │ (Axios)                                       │
│                 │                                               │
└─────────────────┼───────────────────────────────────────────────┘
                  │
                  │ CORS ✅ (WebConfig.java)
                  │ Allowed Origins: localhost:5173, 5174, 3000
                  │
                  ▼
┌─────────────────────────────────────────────────────────────────┐
│                 Spring Boot Backend Server                      │
│                http://localhost:8080/api                        │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ REST Controllers (CORS Enabled)                          │  │
│  │ ├── AuthController (/api/auth)                           │  │
│  │ ├── PostController (/api/posts)                          │  │
│  │ ├── ProjectController (/api/projects)                    │  │
│  │ └── UserController (/api/users)                          │  │
│  └────────────┬──────────────────┬──────────────────────────┘  │
│               │                  │                             │
│               │ Multipart        │ JSON                        │
│               │ File Upload      │ Requests                    │
│               │                  │                             │
│               ▼                  ▼                             │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ Business Logic & Services                                │  │
│  │ ├── FileUploadService ✅ (NEW)                            │  │
│  │ │   └── Handles local file uploads                       │  │
│  │ └── CloudinaryService ❌ (REMOVED)                        │  │
│  └────────┬───────────────────────────┬───────────────────────┘  │
│           │                           │                        │
│           ▼                           ▼                        │
│        Files               Database Queries/Saves             │
│                                                               │
└─────────────────────────────────────────────────────────────────┘
         │                                        │
         │                                        │
         ▼                                        ▼
     Local Storage                         MySQL Database
     uploads/              ────────►       esa_db
     ├── projects/ppt/                    ├── users table
     ├── projects/videos/ ◄─────────      ├── posts table
     └── projects/pdfs/   │               └── projects table
                          │
                    (File paths stored
                     in database)

────────────────────────────────────────────────────────────────────
```

## Data Flow Diagram

### Project Submission Flow
```
┌──────────────────┐
│  User Selects    │
│  Video File      │
└────────┬─────────┘
         │
         ▼
┌──────────────────────────────┐
│  Frontend (StudentDashboard) │
│  Builds MultipartFormData    │
│  - projectName               │
│  - description               │
│  - video (file)              │
│  - studentId                 │
└────────┬─────────────────────┘
         │
         │ FormData with file
         │
         ▼
┌──────────────────────────────────────────┐
│  Backend POST /api/projects (multipart)  │
│  - Extracts files from request           │
│  - Calls FileUploadService.uploadFile()  │
└────────┬─────────────────────────────────┘
         │
         ▼
┌────────────────────────────────────────┐
│  FileUploadService.uploadFile()        │
│  1. Create uploads/projects/videos/    │
│  2. Generate UUID filename             │
│  3. Save file to disk                  │
│  4. Return file path URL               │
└────────┬───────────────────────────────┘
         │
         ▼ File path string
         │ (e.g., http://localhost:8080/uploads/projects/videos/uuid.mp4)
         │
         ▼
┌────────────────────────────────────────┐
│  Save to MySQL Database                │
│  INSERT into projects table:           │
│  - video_url = file path               │
│  - other project details               │
└────────┬───────────────────────────────┘
         │
         ▼
┌────────────────────────────────────┐
│  Persistent Storage               │
│  Disk: uploads/projects/videos/   │
│       └── uuid.mp4                │
│                                   │
│  Database: projects table         │
│       └── video_url column        │
└────────────────────────────────────┘
```

## File Access Flow

### When Company Watches Video
```
┌──────────────────────────────┐
│  Company Dashboard           │
│  Fetches /api/projects       │
└──────────┬───────────────────┘
           │
           ▼
┌──────────────────────────────────────┐
│  Backend /api/projects               │
│  SELECT * FROM projects              │
│  Returns: [{video_url: "http://..}"} │
└──────────┬──────────────────────────┘
           │
           ▼ Returns video_url in JSON
┌──────────────────────────────────┐
│  Frontend CompanyDashboard.jsx   │
│  <video src={videoUrl}           │
│         src="http://localhost:... │
└──────────┬──────────────────────┘
           │
           ▼ Video HTTP Request
┌──────────────────────────────┐
│  Backend Static File Handler │
│  GET /uploads/projects/..    │
└──────────┬───────────────────┘
           │
           ▼
┌──────────────────────────────┐
│  File System (uploads/)      │
│  Return file content         │
└──────────┬───────────────────┘
           │
           ▼
┌──────────────────────────────┐
│  Browser renders <video>     │
│  User watches project demo   │
└──────────────────────────────┘
```

## Directory Structure

```
ESA Project Root
│
├── backend/eas/                    (Spring Boot App)
│   ├── src/main/java/
│   │   └── com/devopstitans/esa/
│   │       ├── config/
│   │       │   └── WebConfig.java ✅ CORS + Static Files
│   │       ├── controller/ ✅ Updated CORS
│   │       │   ├── ProjectController.java
│   │       │   ├── PostController.java
│   │       │   ├── AuthController.java
│   │       │   └── UserController.java
│   │       ├── service/
│   │       │   ├── FileUploadService.java ✅ NEW
│   │       │   └── CloudinaryService.java ❌ UNUSED
│   │       ├── model/
│   │       │   ├── User.java
│   │       │   ├── Post.java
│   │       │   └── Project.java
│   │       └── repository/
│   │           ├── UserRepository.java
│   │           ├── PostRepository.java
│   │           └── ProjectRepository.java
│   │
│   ├── src/main/resources/
│   │   └── application.properties ✅ Updated DB Config
│   │
│   └── pom.xml                     (Maven Dependencies)
│
├── frontend/                       (React + Vite)
│   ├── src/
│   │   ├── pages/
│   │   │   ├── StudentDashboard.jsx ✅ Updated Form
│   │   │   ├── CompanyDashboard.jsx ✅ Video Support
│   │   │   ├── Login.jsx
│   │   │   └── Register.jsx
│   │   ├── styles/
│   │   │   ├── Dashboard.css
│   │   │   ├── Auth.css
│   │   │   └── SocialFeed.css
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   ├── package.json
│   └── vite.config.js
│
├── uploads/ ✅ NEW                 (Local File Storage)
│   ├── projects/
│   │   ├── ppt/
│   │   │   └── [uuid].ppt         (PowerPoint files)
│   │   ├── videos/
│   │   │   └── [uuid].mp4         (Video demonstrations)
│   │   └── pdfs/
│   │       └── [uuid].pdf         (Verification PDFs)
│   └── .gitkeep
│
└── Documentation ✅ NEW
    ├── README.md                   (Project overview)
    ├── SETUP_GUIDE.md             (Step-by-step setup)
    ├── CONFIGURATION_CHECKLIST.md (Verification)
    ├── INSTALLATION_COMPLETE.md   (What changed)
    ├── IMPLEMENTATION_SUMMARY.md  (This file)
    ├── QUICK_REFERENCE.md         (Quick guide)
    ├── startup.bat                (Auto-startup)
    ├── startup.ps1                (PowerShell version)
    ├── diagnose.bat               (Diagnostic tool)
    ├── setup_database.sql         (DB schema)
    └── .env.example               (Env template)
```

## Technology Stack

```
Frontend
├── React 19.2
├── Vite (Build Tool)
├── Axios (HTTP Client)
├── React Router (Navigation)
└── Lucide Icons (UI Icons)

Backend
├── Java 21
├── Spring Boot 4.0.2
├── Spring Data JPA
├── Hibernate (ORM)
├── Lombok (Code Generator)
└── Maven (Build Tool)

Database
├── MySQL 8.0+
├── InnoDB Engine
└── UTF8MB4 Encoding

Storage
├── Local Filesystem
└── HTTP File Serving
```

## Data Model

```
┌──────────────────────────────┐
│          USER                │
├──────────────────────────────┤
│ id (PK)                      │
│ full_name                    │
│ email (UNIQUE)               │
│ password                     │
│ role (STUDENT/COMPANY)       │
│ college_name                 │
│ registration_number          │
│ company_name                 │
│ company_location             │
└──────────────────────────────┘
          △
          │ 1:N (One user has many projects)
          │
┌──────────────────────────────┐
│       PROJECT                │
├──────────────────────────────┤
│ id (PK)                      │
│ project_name                 │
│ description                  │
│ ppt_url ◄──── File Path ─┐   │
│ video_url ◄──── File Path │   │
│ verification_email_url ◄──┼─  │
│ required_funding             │   Stored in
│ status                       │   uploads/
│ project_category             │   folder
│ github_link                  │
│ student_id (FK) ──┐          │
└──────────────────┼──────────┘
                   │
              References User

┌──────────────────────────────┐
│        POST                  │
├──────────────────────────────┤
│ id (PK)                      │
│ author_name                  │
│ author_role                  │
│ content                      │
│ image_url                    │
│ created_at                   │
└──────────────────────────────┘
```

## Request/Response Examples

### Project Submission Request (Multipart)
```
POST /api/projects HTTP/1.1
Host: localhost:8080
Content-Type: multipart/form-data

--boundary
Content-Disposition: form-data; name="projectName"

AI Translation Tool
--boundary
Content-Disposition: form-data; name="video"; filename="demo.mp4"
Content-Type: video/mp4

[Binary video data...]
--boundary--
```

### Project Submission Response
```json
{
  "id": 1,
  "projectName": "AI Translation Tool",
  "videoUrl": "http://localhost:8080/uploads/projects/videos/abc-uuid-def.mp4",
  "status": "PENDING",
  "student": {
    "id": 1,
    "fullName": "John Developer"
  }
}
```

### Fetch Projects Request
```
GET /api/projects HTTP/1.1
Host: localhost:8080
```

### Fetch Projects Response
```json
[
  {
    "id": 1,
    "projectName": "AI Translation",
    "videoUrl": "http://localhost:8080/uploads/projects/videos/uuid.mp4",
    "student": { "fullName": "John Developer" }
  }
]
```

## Security Architecture

```
┌─────────────────────────────────────────────────────────┐
│              Layer 1: Browser                           │
│  - Same-Origin Policy                                  │
│  - HTTPS in production (HTTP in dev)                   │
└──────────────┬──────────────────────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────────────────────┐
│              Layer 2: CORS Policy                       │
│         (WebConfig.java)                               │
│  - Whitelist specific origins                          │
│  - Allow specific methods (GET, POST, etc.)            │
│  - Define allowed headers                              │
└──────────────┬──────────────────────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────────────────────┐
│              Layer 3: API Endpoints                     │
│         (Controllers)                                  │
│  - Input validation                                   │
│  - Authentication checks (future)                      │
│  - Authorization checks (future)                       │
└──────────────┬──────────────────────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────────────────────┐
│              Layer 4: File Storage                      │
│         (FileUploadService)                            │
│  - Unique filenames (UUID)                            │
│  - Safe directory structure                            │
│  - File type handling                                 │
│  - Size restrictions (500MB limit)                    │
└──────────────┬──────────────────────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────────────────────┐
│              Layer 5: Database                          │
│         (MySQL)                                        │
│  - Table relationships (FK constraints)                │
│  - Data validation                                    │
│  - Indexed queries                                    │
│  - Transactions                                       │
└─────────────────────────────────────────────────────────┘
```

## Performance Optimization

```
Database
├── Connection Pool: 10 connections
├── Query Logging: Enabled (dev only)
└── Indexes: On all FK columns

File Upload
├── Max Size: 500MB
├── Async Upload: Supported
└── Folder Organization: By type

Frontend
├── Code Splitting: Built by Vite
├── Asset Optimization: Handled by Vite
└── Lazy Loading: React.lazy()

Backend
├── Caching: Via Spring Cache (future)
├── Pagination: (future)
└── API Response: JSON (minimal payload)
```

## Deployment Architecture (Future)

```
Current: Localhost Development

Localhost
├── Browser (5173)
├── Backend (8080)
├── MySQL (3306)
└── Files (uploads/)

Production Blueprint: (Not implemented)

Cloud
├── Frontend: CDN / Static Hosting
├── Backend: Cloud VM or Container
├── Database: Managed Database Service
└── Storage: Cloud Object Storage (S3/Azure)
```

## Key Improvements Made

```
Before                          After
──────────────────────────────────────────────────────

❌ Cloud Database (TiDB)        ✅ Local MySQL
❌ Cloud Storage (Cloudinary)   ✅ Local Filesystem
❌ CORS Errors                  ✅ Properly Configured
❌ Broken Form Submission       ✅ Fixed MultiPart
❌ No File Storage              ✅ Complete System
❌ Limited Documentation        ✅ 2000+ Lines
❌ Manual Setup Required        ✅ Auto-Start Scripts
❌ Hard to Troubleshoot         ✅ Diagnostic Tools
```

---

**Architecture Last Updated:** February 14, 2026  
**Status:** ✅ Fully Implemented  
**Ready for:** Development & Testing
