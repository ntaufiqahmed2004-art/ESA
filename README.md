# ESA (Entrepreneurship Support Application)

A full-stack web application that connects students with companies for project funding and collaboration.

## Project Overview

**ESA** is a platform where:
- **Students** can submit innovative projects with demonstrations (videos, presentations, PDFs)
- **Companies** can browse projects, filter by funding requirements, and watch video demos
- **Everyone** can share posts and build a professional network

## Quick Start

### Fastest Way: Use Startup Script

**Windows (CMD):**
```bash
startup.bat
```

**Windows (PowerShell):**
```powershell
.\startup.ps1
```

This will automatically:
1. Check prerequisites (Node.js, MySQL, Java)
2. Create uploads folder if needed
3. Start backend on port 8080
4. Start frontend on port 5173
5. Open frontend in your browser

### Manual Setup

See [SETUP_GUIDE.md](./SETUP_GUIDE.md) for detailed instructions.

## Tech Stack

### Backend
- **Java 21** with Spring Boot 4.0.2
- **MySQL 8.0+** for database
- **Maven** for dependency management
- **Lombok** for reducing boilerplate
- **JPA/Hibernate** for ORM

### Frontend
- **React 19.2** with Vite bundler
- **Axios** for HTTP requests
- **React Router** for navigation
- **Lucide Icons** for UI components
- **CSS3** for styling

## Project Structure

```
ESA/
├── backend/
│   └── eas/
│       ├── src/main/java/com/devopstitans/esa/
│       │   ├── config/           # Configuration (CORS, WebConfig)
│       │   ├── controller/        # REST API endpoints
│       │   ├── model/             # Database entities
│       │   ├── repository/        # Database access
│       │   ├── service/           # Business logic
│       │   └── dto/               # Data transfer objects
│       ├── src/main/resources/
│       │   └── application.properties  # Backend config
│       └── pom.xml
├── frontend/
│   ├── src/
│   │   ├── pages/              # Page components
│   │   ├── components/         # Reusable components
│   │   ├── styles/             # CSS files
│   │   ├── App.jsx             # Main app component
│   │   └── main.jsx            # Entry point
│   ├── package.json
│   └── vite.config.js
├── uploads/                     # Local file storage (auto-created)
└── SETUP_GUIDE.md              # Detailed setup instructions
```

## Key Features

### 🎓 Student Dashboard
- **Home Feed:** Browse posts from other students
- **Create Posts:** Share updates with optional images
- **Submit Projects:** Upload projects with:
  - PPT presentation
  - Video demo (stored locally)
  - Verification PDF
  - Project metadata (name, category, funding, GitHub link)

### 🏢 Company Dashboard
- **Project Browser:** View all submissions
- **Smart Filtering:** Filter by funding range
- **Video Reels:** Watch demo videos inline
- **Profile Management:** Update company information

### 📁 File Storage
- Videos, presentations, and PDFs stored locally in `uploads/` folder
- File paths saved to MySQL database
- Accessible via: `http://localhost:8080/uploads/[category]/[filename]`

### 🔐 Authentication
- User registration (Student/Company)
- Secure login with credentials
- Session management via localStorage

## API Endpoints

### Authentication (`/api/auth`)
- `POST /register` - Register new user
- `POST /login` - User login

### Posts (`/api/posts`)
- `GET /` - Fetch all posts (LIFO order)
- `POST /` - Create new post
- `DELETE /{id}` - Delete post

### Projects (`/api/projects`)
- `GET /` - Get all projects
- `POST /` - Submit project (multipart form data)
- `PUT /{id}` - Update project
- `DELETE /{id}` - Delete project

### Users (`/api/users`)
- `GET /{id}` - Get user profile
- `PUT /{id}` - Update profile

## Database Configuration

**Default Credentials:**
- Host: `localhost:3306`
- Database: `esa_db`
- Username: `root`
- Password: `taufiq123`

Create database:
```sql
CREATE DATABASE esa_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

## CORS Setup

The application accepts requests from:
- `http://localhost:5173` (Frontend dev server)
- `http://localhost:5174` (Alternative)
- `http://localhost:3000` (Alternative)

Configure in [backend/eas/src/main/java/com/devopstitans/esa/config/WebConfig.java](./backend/eas/src/main/java/com/devopstitans/esa/config/WebConfig.java)

## File Upload Configuration

**Max File Size:** 500MB  
**Upload Folder:** `uploads/` (at project root)  
**Organized by:**
- `projects/ppt/` - PowerPoint files
- `projects/videos/` - Video demonstrations
- `projects/pdfs/` - Verification documents

Configure in [application.properties](./backend/eas/src/main/resources/application.properties):
```properties
spring.servlet.multipart.max-file-size=500MB
spring.servlet.multipart.max-request-size=500MB
```

## Troubleshooting

### Port Already in Use
If port 8080 or 5173 is already in use:

**Backend:** Change in `backend/eas/src/main/resources/application.properties`:
```properties
server.port=8081
```

**Frontend:** Change in `frontend/vite.config.js`

### CORS Errors
1. Verify backend is running on http://localhost:8080
2. Check origin is in WebConfig.java allowed list
3. Restart both servers

### MySQL Connection Failed
```bash
# Verify MySQL is running
mysql -u root -p

# Check credentials in application.properties
# Default: root/taufiq123
```

### Files Not Uploading
1. Ensure `uploads/` folder exists
2. Check file size < 500MB
3. Verify backend has write permissions
4. Check backend logs for detailed errors

## Development Workflow

### Start Development
```bash
# Terminal 1: Backend
cd backend/eas
mvn spring-boot:run

# Terminal 2: Frontend
cd frontend
npm install  # First time only
npm run dev
```

### Frontend Build
```bash
cd frontend
npm run build  # Production build
npm run preview  # Preview build
```

### Backend Build
```bash
cd backend/eas
mvn clean package  # Create JAR
mvn clean install  # With local repository
```

## Environment Variables

### Frontend (.env)
```
VITE_API_BASE_URL=http://localhost:8080
VITE_UPLOAD_BASE_URL=http://localhost:8080/uploads
```

### Backend (application.properties)
```
spring.datasource.url=jdbc:mysql://localhost:3306/esa_db
spring.datasource.username=root
spring.datasource.password=taufiq123
server.port=8080
```

## Performance Tips

1. **Image Optimization:** Compress images before uploading
2. **Database Indexing:** MySQL auto-indexes primary keys
3. **Connection Pooling:** Hibernate connection pool set to 10
4. **Lazy Loading:** JPA entities use lazy loading by default

## Security Notes

⚠️ **Development Only:** This setup is for local development. For production:
- Use environment variables for credentials
- Enable password encryption
- Use HTTPS
- Implement proper authentication (JWT, OAuth)
- Add input validation and sanitization
- Rate limiting for APIs

## Common Issues

| Issue | Solution |
|-------|----------|
| `Connection refused` on port 8080 | Start backend server |
| `CORS error` in browser | Check CORS config in WebConfig.java |
| `File upload fails` | Ensure `uploads/` folder exists |
| `Table doesn't exist` | Restart backend (Hibernate creates tables) |
| `Blank page` on localhost:5173 | Clear cache, run `npm install` |

## Useful Commands

```bash
# Backend
cd backend/eas
mvn clean install          # Full build
mvn spring-boot:run        # Run development
mvn test                   # Run tests

# Frontend
cd frontend
npm install                # Install dependencies
npm run dev                # Development server
npm run build              # Production build
npm run lint               # Check code quality

# MySQL
mysql -u root -p          # Connect to MySQL
SHOW DATABASES;           # List databases
USE esa_db;               # Select database
SHOW TABLES;              # List tables
```

## Adding New Features

### Add New Entity
1. Create entity in `backend/eas/src/main/java/com/devopstitans/esa/model/`
2. Create repository in `repository/` folder
3. Create controller in `controller/` folder
4. Add routes and service if needed

### Add New Frontend Page
1. Create component in `frontend/src/pages/`
2. Create CSS in `frontend/src/styles/`
3. Add route in `frontend/src/App.jsx`
4. Update navigation

## Testing

### Manual Testing
1. Register as Student and Company
2. Submit posts and projects
3. Upload files and verify in `uploads/` folder
4. Check database tables for records
5. Verify file access via direct URLs

### Automated Testing
```bash
cd backend/eas
mvn test
```

## Deployment

### Build for Production
```bash
# Backend
cd backend/eas
mvn clean package

# Frontend
cd frontend
npm run build
```

### Docker (Optional)
Create `Dockerfile` and `docker-compose.yml` for containerized deployment.

## Learn More

- [Spring Boot Documentation](https://spring.io/projects/spring-boot)
- [React Documentation](https://react.dev)
- [Vite Guide](https://vitejs.dev)
- [MySQL Documentation](https://dev.mysql.com/doc/)

## License

This project is created for Educational purposes.

## Contributors

- DevOps Titans Team
- Built with ❤️ for Entrepreneurship Support

## Support

Issues or questions? Check:
- [SETUP_GUIDE.md](./SETUP_GUIDE.md) for setup issues
- Backend logs in console
- Browser console (F12) for frontend errors
- Browser network tab for API issues

---

**Last Updated:** February 14, 2026  
**Version:** 1.0.0  
**Status:** Development Ready ✅
