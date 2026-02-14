# ESA Project - Local Setup Guide

This guide will help you run the entire ESA (Entrepreneurship Support Application) project on localhost with MySQL database and local file storage.

## Prerequisites
- Java 21 or higher installed
- MySQL 8.0+ installed and running
- Node.js and npm installed
- Maven (comes with Spring Boot)

## Database Setup

### 1. Create MySQL Database

Open MySQL CLI and run:

```sql
CREATE DATABASE esa_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Verify the database was created:
```sql
SHOW DATABASES;
USE esa_db;
```

### 2. Configure MySQL Credentials

The backend is already configured to use:
- **Host:** localhost:3306
- **Database:** esa_db
- **Username:** root
- **Password:** taufiq123

If your MySQL username/password is different, update [application.properties](./backend/eas/src/main/resources/application.properties):

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/esa_db?useSSL=false&serverTimezone=UTC
spring.datasource.username=YOUR_USERNAME
spring.datasource.password=YOUR_PASSWORD
```

## File Storage Setup

### 1. Create Uploads Folder

The application stores files in an `uploads/` folder at the root of the project.

Run this command from the root directory:

```bash
# Windows (PowerShell)
mkdir uploads

# Or manually create the folder through File Explorer
```

The folder structure will be:
```
📁 uploads/
├── 📁 projects/
│   ├── 📁 ppt/
│   ├── 📁 videos/
│   └── 📁 pdfs/
```

These subfolders will be created automatically by the application when you first upload files.

### 2. File Access Configuration

All uploaded files are accessible via:
```
http://localhost:8080/uploads/[category]/[filename]
```

Example:
- PPT: `http://localhost:8080/uploads/projects/ppt/abc123.ppt`
- Video: `http://localhost:8080/uploads/projects/videos/xyz789.mp4`
- PDF: `http://localhost:8080/uploads/projects/pdfs/doc456.pdf`

## Backend Setup

### 1. Navigate to Backend Directory

```bash
cd backend/eas
```

### 2. Build the Project

```bash
# On Windows
mvnw clean package

# On Mac/Linux
./mvnw clean package
```

### 3. Run the Backend Server

```bash
# Option 1: Maven
mvn spring-boot:run

# Option 2: Java (after building)
java -jar target/eas-0.0.1-SNAPSHOT.jar
```

The backend should start on **http://localhost:8080**

You should see messages like:
```
Tomcat started on port(s): 8080
```

## Frontend Setup

### 1. Navigate to Frontend Directory

```bash
cd frontend
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Run Development Server

```bash
npm run dev
```

The frontend should be available at **http://localhost:5173**

## API Endpoints Summary

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Posts (Social Feed)
- `GET /api/posts` - Get all posts
- `POST /api/posts` - Create new post
- `DELETE /api/posts/{id}` - Delete post

### Projects
- `GET /api/projects` - Get all projects
- `POST /api/projects` - Submit project (multipart/form-data with files)
- `PUT /api/projects/{id}` - Update project
- `DELETE /api/projects/{id}` - Delete project

### Users
- `GET /api/users/{id}` - Get user profile
- `PUT /api/users/{id}` - Update user profile

## CORS Configuration

The application supports CORS from:
- http://localhost:3000
- http://localhost:5173
- http://localhost:5174

If you're running on a different port, update [WebConfig.java](./backend/eas/src/main/java/com/devopstitans/esa/config/WebConfig.java)

## Features

### Student Dashboard
- **Home Feed:** View posts from other students
- **Post Creation:** Share updates with images
- **Project Submission:** Submit projects with:
  - PPT presentation
  - Video demo
  - Verification PDF
  - Project details (name, category, funding needed, GitHub link)

### Company Dashboard
- **Project Feed:** Browse all submitted projects
- **Funding Filter:** Filter projects by funding range
- **Reels:** Watch video demos from all projects
- **Bio Management:** Update company profile

### File Storage
All files are stored locally in the `uploads/` folder and saved to MySQL database with file path references.

## Troubleshooting

### Issue: CORS Error
**Solution:** Check that both frontend and backend are running and CORS origins are correctly configured in WebConfig.java

### Issue: Connection Refused Error
**Solution:** 
1. Ensure MySQL is running
2. Check MySQL credentials in application.properties
3. Make sure database `esa_db` exists

### Issue: File Upload Fails
**Solution:**
1. Ensure `uploads/` folder exists in the root directory
2. Check that the backend has write permissions to the uploads folder
3. Verify file size doesn't exceed 500MB limit

### Issue: Tables Not Created
**Solution:** The application uses `spring.jpa.hibernate.ddl-auto=update` which automatically creates tables. If tables don't appear:
1. Check backend logs for errors
2. Manually create tables (Hibernate should do this automatically)

## Default File Size Limits
- Max file size: 500MB
- Max request size: 500MB

These can be changed in [application.properties](./backend/eas/src/main/resources/application.properties):
```properties
spring.servlet.multipart.max-file-size=500MB
spring.servlet.multipart.max-request-size=500MB
```

## Port Configuration

If you need to change ports:

**Backend:** Edit [application.properties](./backend/eas/src/main/resources/application.properties)
```properties
server.port=8080
```

**Frontend:** Edit [vite.config.js](./frontend/vite.config.js) to change the dev server port

## Database Schema

The application uses three main entities:

### Users Table
```sql
CREATE TABLE users (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    full_name VARCHAR(255),
    email VARCHAR(255) UNIQUE,
    password VARCHAR(255),
    role VARCHAR(50),
    college_name VARCHAR(255),
    registration_number VARCHAR(100),
    company_name VARCHAR(255),
    company_location VARCHAR(255),
    ...
);
```

### Posts Table
```sql
CREATE TABLE posts (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    author_name VARCHAR(255),
    author_role VARCHAR(50),
    content LONGTEXT,
    image_url LONGTEXT
);
```

### Projects Table
```sql
CREATE TABLE projects (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    project_name VARCHAR(255),
    description VARCHAR(1000),
    ppt_url LONGTEXT,
    video_url LONGTEXT,
    verification_email_url LONGTEXT,
    required_funding DECIMAL(10,2),
    status VARCHAR(50),
    project_category VARCHAR(100),
    github_link VARCHAR(500),
    team_size VARCHAR(50),
    student_id BIGINT,
    FOREIGN KEY (student_id) REFERENCES users(id)
);
```

## Running the Full Application

1. **Start MySQL Server**
   ```bash
   # Make sure MySQL is running
   ```

2. **Terminal 1 - Start Backend**
   ```bash
   cd backend/eas
   mvn spring-boot:run
   ```

3. **Terminal 2 - Start Frontend**
   ```bash
   cd frontend
   npm run dev
   ```

4. **Open Browser**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:8080/api/

5. **Test the Application**
   - Register as Student or Company
   - Login with credentials
   - Submit posts or projects
   - Verify files are saved in `uploads/` folder and database

## Support

For issues or questions about the setup, check:
1. Console logs in terminal
2. Browser console (F12)
3. Backend logs (Spring Boot server output)
4. MySQL logs if database connection fails

---

**Last Updated:** February 14, 2026
