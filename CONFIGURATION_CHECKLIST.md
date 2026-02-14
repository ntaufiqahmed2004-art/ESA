# ESA Configuration Checklist

Use this checklist to verify that everything is properly configured before running the application.

## ✅ Prerequisites

- [ ] Java 21+ installed (`java -version`)
- [ ] MySQL 8.0+ installed and running (`mysql -u root -p`)
- [ ] Node.js installed (`node -v`)
- [ ] npm installed (`npm -v`)

## ✅ Database Setup

- [ ] MySQL is running
- [ ] Database `esa_db` created (or will auto-create)
- [ ] MySQL credentials correct in `application.properties`:
  - Username: `root`
  - Password: `taufiq123`
  - Port: `3306`
- [ ] Can connect with: `mysql -u root -ptaufiq123 -e "SELECT 1"`

## ✅ Backend Configuration

- [ ] [application.properties](./backend/eas/src/main/resources/application.properties) reviewed:
  - [ ] MySQL connection URL correct
  - [ ] File upload directory set to `uploads/`
  - [ ] Server port is `8080`
  - [ ] Max file size is `500MB`
- [ ] [WebConfig.java](./backend/eas/src/main/java/com/devopstitans/esa/config/WebConfig.java):
  - [ ] CORS origins include `http://localhost:5173`
  - [ ] CORS origins include `http://localhost:5174`
  - [ ] CORS origins include `http://localhost:3000`
  - [ ] Static resource handler configured for `/uploads/**`

## ✅ Frontend Configuration

- [ ] [vite.config.js](./frontend/vite.config.js) checked:
  - [ ] Dev server port is `5173` (or configured alternate)
- [ ] [package.json](./frontend/package.json) dependencies installed
- [ ] All API calls use `http://localhost:8080` as base URL

## ✅ File Storage

- [ ] `uploads/` folder exists in project root
- [ ] Check: `ls -la uploads/` (or through file explorer on Windows)
- [ ] Backend has write permissions to `uploads/`
- [ ] Folder path in `application.properties` matches actual location

## ✅ Controller Configuration

- [ ] [AuthController.java](./backend/eas/src/main/java/com/devopstitans/esa/controller/AuthController.java):
  - [ ] CORS configured with multiple origins
- [ ] [PostController.java](./backend/eas/src/main/java/com/devopstitans/esa/controller/PostController.java):
  - [ ] CORS configured with multiple origins
  - [ ] `findAllByOrderByIdDesc()` method exists in PostRepository
- [ ] [ProjectController.java](./backend/eas/src/main/java/com/devopstitans/esa/controller/ProjectController.java):
  - [ ] CORS configured with multiple origins
  - [ ] Uses `FileUploadService` for file uploads (NOT CloudinaryService)
  - [ ] Multipart endpoint configured
- [ ] [UserController.java](./backend/eas/src/main/java/com/devopstitans/esa/controller/UserController.java):
  - [ ] CORS configured with multiple origins

## ✅ Service Configuration

- [ ] [FileUploadService.java](./backend/eas/src/main/java/com/devopstitans/esa/service/FileUploadService.java) exists
  - [ ] Has `uploadFile()` method
  - [ ] Has `deleteFile()` method
  - [ ] Configured to use local `uploads/` folder

## ✅ Model Configuration

- [ ] [Post.java](./backend/eas/src/main/java/com/devopstitans/esa/model/Post.java) has fields:
  - [ ] `id`, `authorName`, `authorRole`, `content`, `imageUrl`
- [ ] [Project.java](./backend/eas/src/main/java/com/devopstitans/esa/model/Project.java) has fields:
  - [ ] `pptUrl`, `videoUrl`, `verificationEmailUrl`
  - [ ] `student` relationship (ManyToOne with User)
- [ ] [User.java](./backend/eas/src/main/java/com/devopstitans/esa/model/User.java) has fields:
  - [ ] `id`, `fullName`, `email`, `password`, `role`
  - [ ] At least one relationship with Project (OneToMany)

## ✅ Frontend Components

- [ ] [StudentDashboard.jsx](./frontend/src/pages/StudentDashboard.jsx):
  - [ ] Uses proper multipart form for project submission
  - [ ] Includes `studentId` in form data
  - [ ] Displays video uploaded files
- [ ] [CompanyDashboard.jsx](./frontend/src/pages/CompanyDashboard.jsx):
  - [ ] Fetches projects with videos
  - [ ] Has "Reels" section that displays videos
  - [ ] Video `<video>` tags use correct `src` format

## ✅ Build & Runtime

- [ ] Backend builds without errors:
  ```bash
  cd backend/eas
  mvn clean package
  ```
- [ ] Frontend builds without errors:
  ```bash
  cd frontend
  npm run build
  ```

## ✅ Testing

### Database Test
```sql
-- Run in MySQL
SHOW DATABASES;
USE esa_db;
SHOW TABLES;
SELECT COUNT(*) FROM users;
```

### Backend Test
```bash
# In backend/eas directory
mvn spring-boot:run
# Should see: "Tomcat started on port(s): 8080"
```

### Frontend Test
```bash
# In frontend directory
npm run dev
# Should see: "VITE v... ready in ... ms"
# Access: http://localhost:5173
```

### API Test (with curl or Postman)
```bash
# Test backend connectivity
curl http://localhost:8080/api/posts

# Should return: [] (empty array) or existing posts
```

### File Upload Test
```bash
# Try uploading a small file through the application UI
# Check that file appears in uploads/ folder
ls uploads/projects/videos/
```

## ✅ Common Port Conflicts

- [ ] Port 8080 is available (Backend)
- [ ] Port 5173 is available (Frontend)
- [ ] Port 3306 is available (MySQL)

If ports are in use, change them in:
- Backend: `application.properties` → `server.port=8081`
- Frontend: `vite.config.js` → `port: 5174`
- MySQL: Reinstall or configure different port (change in `application.properties`)

## ✅ Performance Optimization

- [ ] MySQL connection pool size set to 10 (optimal for development)
- [ ] Max file size reasonable (500MB for development)
- [ ] Database indexes created on foreign keys
- [ ] CORS `maxAge` set appropriately (3600 seconds)

## ✅ Security (Development Only!)

- [ ] ⚠️ Credentials stored in plain text (OK for local dev only)
- [ ] ⚠️ CORS allows all methods (OK for local dev, restrict in production)
- [ ] ⚠️ No password encryption (add bcrypt before production)
- [ ] ⚠️ No JWT/OAuth (add authentication before production)

## ✅ Logging & Monitoring

- [ ] Backend logs visible in console
- [ ] Browser console shows no errors (F12)
- [ ] Backend logs include SQL queries (`show-sql=true` in `application.properties`)
- [ ] Check backend logs for "created FILES successfully" messages

## ✅ Startup Sequence

1. [ ] **Minute 1:** Start MySQL Server
2. [ ] **Minute 2:** Start Backend (`mvn spring-boot:run`)
3. [ ] **Minute 3:** Wait for "Tomcat started" message
4. [ ] **Minute 4:** Start Frontend (`npm run dev`)
5. [ ] **Minute 5:** Open http://localhost:5173 in browser
6. [ ] **Minute 6:** Test: Register → Login → Submit Post/Project

## ✅ Shutdown Sequence

1. [ ] Stop Frontend (Ctrl+C in terminal)
2. [ ] Stop Backend (Ctrl+C in terminal)
3. [ ] Close all browser tabs
4. [ ] (Optional) Stop MySQL: Stop MySQL service

## ⚠️ Troubleshooting Quick Links

- **CORS Error?** → Check WebConfig.java origins
- **File not uploading?** → Check `uploads/` folder exists
- **Database connection failed?** → Check MySQL is running
- **Port already in use?** → Check what's using that port, change port in config
- **Tables not created?** → Wait 5 seconds after backend starts, check logs
- **Blank screen?** → Clear cache, hard refresh (Ctrl+Shift+R)

## 📋 Sign-Off

- [ ] All checkboxes completed ✓
- [ ] Application runs without errors
- [ ] Can register as Student and Company
- [ ] Can submit posts and projects
- [ ] Files upload and save to database
- [ ] Videos playable in Company dashboard

---

**Date Checked:** __________  
**By:** __________  
**Status:** [ ] Ready [ ] Blocked [ ] Needs Work

**Notes:**
```
_____________________________________________
_____________________________________________
_____________________________________________
```

Save this checklist for reference!
