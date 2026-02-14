# ESA Quick Reference Guide

## 🚀 Quick Start Commands

### Fastest Way - One Click
```bash
startup.bat              # Windows CMD
# or
.\startup.ps1           # Windows PowerShell
```

### Manual Start (3 Terminals)
```bash
# Terminal 1: Backend
cd backend/eas
mvn spring-boot:run

# Terminal 2: Frontend
cd frontend
npm run dev

# Terminal 3: Optional - Monitor uploads
cd uploads
dir /s
```

### Diagnostic Check
```bash
diagnose.bat            # Check if everything is configured
```

---

## 📍 Important URLs

| Service | URL | Notes |
|---------|-----|-------|
| **Frontend** | http://localhost:5173 | React app |
| **Backend API** | http://localhost:8080/api | REST endpoints |
| **Backend Health** | http://localhost:8080 | Just the server |
| **MySQL** | localhost:3306 | Database server |
| **Uploaded Files** | http://localhost:8080/uploads | File access |

---

## 📁 Key Files

### Backend Configuration
```
backend/eas/src/main/resources/application.properties
├── Database: esa_db
├── MySQL User: root
├── MySQL Pass: taufiq123
├── Upload Dir: uploads/
└── Server Port: 8080
```

### Frontend Configuration
```
frontend/vite.config.js
└── Dev Server Port: 5173

frontend/src/pages/StudentDashboard.jsx
└── API Base: http://localhost:8080
```

### File Locations
```
uploads/
├── projects/ppt/[*.ppt]
├── projects/videos/[*.mp4]
└── projects/pdfs/[*.pdf]
```

---

## 🔌 Database Credentials

```
Host:     localhost
Port:     3306
Database: esa_db
Username: root
Password: taufiq123
```

### Quick MySQL Commands
```sql
-- Connect
mysql -u root -ptaufiq123

-- Check database
USE esa_db;
SHOW TABLES;

-- View data
SELECT * FROM users;
SELECT * FROM posts;
SELECT * FROM projects;

-- Count records
SELECT COUNT(*) FROM users;
SELECT COUNT(*) FROM projects;

-- Delete all data (be careful!)
TRUNCATE TABLE posts;
TRUNCATE TABLE projects;
DELETE FROM users;
```

---

## 📝 API Endpoints

### Authentication
```
POST /api/auth/register
POST /api/auth/login
```

### Posts
```
GET    /api/posts           # Get all posts
POST   /api/posts           # Create post
DELETE /api/posts/{id}      # Delete post
```

### Projects
```
GET    /api/projects        # Get all projects
POST   /api/projects        # Submit project (multipart)
PUT    /api/projects/{id}   # Update project
DELETE /api/projects/{id}   # Delete project
```

### Users
```
GET    /api/users/{id}      # Get user profile
PUT    /api/users/{id}      # Update profile
```

---

## 🔧 Common Tasks

### Kill Process on Port 8080 (Windows)
```bash
netstat -ano | findstr :8080      # Find PID
taskkill /PID [PID] /F            # Kill it
```

### Kill Process on Port 5173 (Windows)
```bash
netstat -ano | findstr :5173
taskkill /PID [PID] /F
```

### View All Uploaded Files
```bash
dir /s uploads\
# or in PowerShell
Get-ChildItem -Recurse uploads\
```

### Check MySQL is Running
```bash
mysql -u root -ptaufiq123 -e "SELECT NOW();"
```

### View Recent Projects
```sql
SELECT project_name, student_id, created_at 
FROM projects 
ORDER BY created_at DESC 
LIMIT 10;
```

### Reset Database (Start Fresh)
```bash
# Warning: This deletes everything!
mysql -u root -ptaufiq123 -e "DROP DATABASE esa_db;"
# Then restart the backend - it recreates the DB
```

---

## 📊 Folder Structure at a Glance

```
C:\Users\ntauf\OneDrive\Desktop\ESA\
├── backend/eas/                       # Spring Boot backend
│   ├── src/main/resources/
│   │   └── application.properties     # ✓ MySQL config
│   └── pom.xml
├── frontend/                          # React frontend
│   ├── src/
│   ├── package.json
│   └── vite.config.js
├── uploads/                           # ✓ File storage (new)
│   ├── projects/ppt/
│   ├── projects/videos/
│   └── projects/pdfs/
├── README.md                          # ✓ Project docs
├── SETUP_GUIDE.md                     # ✓ Setup instructions
├── CONFIGURATION_CHECKLIST.md         # ✓ Verification
├── INSTALLATION_COMPLETE.md           # ✓ Install summary
├── startup.bat                        # ✓ Auto-start script
├── startup.ps1                        # ✓ PowerShell version
├── diagnose.bat                       # ✓ Config checker
├── setup_database.sql                 # ✓ DB schema
└── .env.example                       # ✓ Env template
```

---

## ⚙️ Configuration Values

### Server Ports
- Backend: `8080`
- Frontend: `5173`
- MySQL: `3306`

### File Sizes
- Max file: `500MB`
- Max request: `500MB`

### MySQL
- Character Set: `utf8mb4`
- Collation: `utf8mb4_unicode_ci`
- Dialect: `MySQL8Dialect`

### Connection Pool
- Hikari pool size: `10`

---

## 🐛 Quick Troubleshooting

| Issue | Command to Check | Solution |
|-------|------------------|----------|
| MySQL not working | `mysql -u root -ptaufiq123 -e "SELECT 1"` | Start MySQL service |
| Port 8080 in use | `netstat -ano \| findstr :8080` | Kill process or change port |
| No uploads folder | `dir uploads` | Create: `mkdir uploads` |
| Database doesn't exist | `mysql -e "SHOW DATABASES;"` | Restart backend |
| Can't login | Check `users` table | Register first |
| Video won't play | Check `uploads/projects/videos/` | Verify file exists |
| CORS error | Check WebConfig.java | Restart backend |

---

## 📱 Testing Checklist

- [ ] Backend starts (no errors)
- [ ] Frontend starts (http://localhost:5173)
- [ ] Can access database via MySQL CLI
- [ ] Can register new user
- [ ] Can login
- [ ] Can create post
- [ ] Can submit project with files
- [ ] Files appear in `uploads/` folder
- [ ] Can view videos in Company dashboard
- [ ] No console errors in browser (F12)

---

## 🔐 Important Credentials

```
MySQL Username: root
MySQL Password: taufiq123

(NO OTHER AUTHENTICATION BY DEFAULT)
⚠️ For production, use proper authentication!
```

---

## 📚 Documentation Map

| Document | When to Use |
|----------|------------|
| **README.md** | Understanding the project |
| **SETUP_GUIDE.md** | Step-by-step installation |
| **CONFIGURATION_CHECKLIST.md** | Verify configuration |
| **INSTALLATION_COMPLETE.md** | What was changed |
| **This file** | Quick reference |
| **setup_database.sql** | Manual DB creation |

---

## 🎯 Startup Workflow

```
1. Run diagnose.bat
   ↓
2. If OK → Run startup.bat
   ↓
3. Wait 5 seconds for servers
   ↓
4. Browser opens to http://localhost:5173
   ↓
5. Register → Login → Test features
   ↓
6. Monitor: Backend terminal + Browser console + uploads/ folder
```

---

## 🚨 Emergency Commands

### Stop Everything
```bash
# Close all terminals (Ctrl+C)
# Or kill processes:
taskkill /F /IM java.exe              # Kill Java (backend)
taskkill /F /IM node.exe              # Kill Node (frontend)
```

### Reset Everything
```bash
# Delete database (careful!)
mysql -u root -ptaufiq123 -e "DROP DATABASE esa_db;"

# Delete uploaded files
rmdir /s uploads

# Restart backend (recreates DB and folders)
cd backend/eas && mvn spring-boot:run
```

### Full Clean Build
```bash
# Backend
cd backend/eas
mvn clean install

# Frontend
cd frontend
rm -r node_modules
npm install
npm run build
```

---

## 💾 Backup Commands

### Backup Database
```bash
mysqldump -u root -ptaufiq123 esa_db > backup.sql
```

### Restore Database
```bash
mysql -u root -ptaufiq123 esa_db < backup.sql
```

### Backup Uploaded Files
```bash
# ZIP the uploads folder
# Windows: Use right-click → Send to → Compressed folder
# Or: `7z a uploads_backup.7z uploads/`
```

---

## 📈 Performance Checking

### Check Backend Response Time
```bash
time curl -X GET http://localhost:8080/api/posts
```

### Monitor Database
```sql
-- Check active connections
SHOW PROCESSLIST;

-- Check table sizes
SELECT 
    table_name, 
    ROUND(((data_length + index_length) / 1024 / 1024), 2) AS size_mb
FROM information_schema.TABLES 
WHERE table_schema = 'esa_db';
```

---

## 📞 Getting Help

1. **Check Logs**
   - Backend: Terminal running Spring Boot
   - Frontend: Browser F12 console

2. **Read Docs**
   - SETUP_GUIDE.md for installation
   - README.md for project info

3. **Run Diagnostic**
   ```bash
   diagnose.bat
   ```

4. **Manual Checks**
   ```bash
   mysql -u root -ptaufiq123 esa_db -e "SHOW TABLES;"
   dir uploads\
   ```

---

## ✅ You're Ready!

If everything in the checklist is done, you can:
1. Run `startup.bat` or `startup.ps1`
2. Open http://localhost:5173
3. Start testing!

**Questions?** Check SETUP_GUIDE.md first.

---

**Quick Reference Card**
- Created: February 14, 2026
- For: ESA Local Development Setup
- Status: ✅ Ready to Use
