# Quick Fix for Backend Startup Issues

## Problem
Backend tries to connect to database `esa_db` which doesn't exist yet, causing crash.

## Solution Applied
Updated `application.properties` to:
1. Use `createDatabaseIfNotExist=true` - MySQL will auto-create the database
2. Removed incompatible Hibernate dialect - now auto-detects
3. Set `ddl-auto=update` - Hibernate creates tables automatically

## Before Starting Backend Again

### Step 1: Verify MySQL is Installing and Running

On Windows, MySQL should be in Services. Check if it's running:

**Option A: Check Services**
- Press `Win + R`
- Type `services.msc` 
- Look for "MySQL80" or "MySQL57" or similar
- If not running, right-click → Start

**Option B: Check from Command Line**
```powershell
# This tests if MySQL is running
"SELECT 1" | mysql -u root -ptaufiq123
```
You should see: `1`

### Step 2: What's Different Now

**Before (Failed):**
```
spring.datasource.url=jdbc:mysql://localhost:3306/esa_db
→ Error: Unknown database 'esa_db'
```

**After (Will Work):**
```
spring.datasource.url=jdbc:mysql://localhost:3306/esa_db?createDatabaseIfNotExist=true
→ MySQL creates esa_db automatically
```

### Step 3: Start Backend Again

```powershell
cd C:\Users\ntauf\OneDrive\Desktop\ESA\backend\eas
.\mvnw spring-boot:run
```

### Expected Output

**Success** - You should see:
```
Tomcat initialized with port 8080 (http)
Starting service [Tomcat]
Hibernate: CREATE TABLE IF NOT EXISTS users ...
Hibernate: CREATE TABLE IF NOT EXISTS posts ...
Hibernate: CREATE TABLE IF NOT EXISTS projects ...
Application started successfully
```

**Not Started Yet** - If you see:
```
Waiting for database...
```
→ MySQL is not running, start it first

**Still Getting Errors** - Check:
1. Is MySQL running? (Check Services)
2. Is password correct? (`taufiq123`)
3. Clean and rebuild:
   ```powershell
   .\mvnw clean spring-boot:run
   ```

## File Changes Made

### 1. `application.properties` - Updated ✅
- Added `createDatabaseIfNotExist=true`
- Removed `MySQL8Dialect` (caused ClassNotFoundException)
- Let Hibernate auto-detect dialect

### 2. MySQL Credentials
```
Host:     localhost:3306
Username: root
Password: taufiq123
Database: esa_db (auto-created)
```

### 3. First Run Behavior
- First time: Creates `esa_db` and all tables
- Subsequent runs: Uses existing database

## Troubleshooting

| Error | Cause | Fix |
|-------|-------|-----|
| `Unknown database 'esa_db'` | MySQL not running OR password wrong | Start MySQL, verify credentials |
| `Could not load requested class: org.hibernate.dialect.MySQL8Dialect` | Dialect mismatch with Hibernate 7.2.1 | ✅ FIXED - removed explicit dialect |
| `Connection refused` | MySQL not listening on 3306 | Restart MySQL service |
| `Access denied for user 'root'@'localhost'` | Wrong password | Check password is `taufiq123` |

## Next Steps

1. ✅ **Verify MySQL is Running**
   - Open Services (Win+R → services.msc)
   - Find MySQL → Start if not running

2. ✅ **Start Backend**
   ```powershell
   cd backend/eas
   .\mvnw spring-boot:run
   ```

3. ✅ **Backend should stay running** on http://localhost:8080

4. ✅ **Start Frontend** (new terminal)
   ```powershell
   cd frontend
   npm run dev
   ```

5. ✅ **Open Browser** to http://localhost:5173

## Verify It's Working

### Check Backend is Running
```powershell
curl http://localhost:8080/api/posts
# Should return: []  (empty array)
```

### Check Database was Created
```powershell
"SHOW DATABASES;" | mysql -u root -ptaufiq123
# Should show: esa_db
```

### Check Tables were Created
```powershell
"USE esa_db; SHOW TABLES;" | mysql -u root -ptaufiq123
# Should show: users, posts, projects
```

---

**Status:** ✅ Ready to Start Backend  
**Next:** Start MySQL, then run `.\mvnw spring-boot:run`
