-- ====================================================================
-- ESA Database Setup Script for MySQL
-- ====================================================================
-- This script creates the database and tables for the ESA application
-- 
-- Usage:
--   1. Open MySQL command line or MySQL Workbench
--   2. Copy and paste this entire script
--   3. OR run: mysql -u root -p < setup_database.sql

-- ====================================================================
-- Step 1: Create Database
-- ====================================================================

CREATE DATABASE IF NOT EXISTS esa_db 
CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

-- Select the database
USE esa_db;

-- ====================================================================
-- Step 2: Create Users Table
-- ====================================================================

CREATE TABLE IF NOT EXISTS users (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    full_name VARCHAR(255),
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255),
    role VARCHAR(50),
    college_name VARCHAR(255),
    registration_number VARCHAR(100),
    company_name VARCHAR(255),
    company_location VARCHAR(255),
    age INT,
    bio LONGTEXT,
    industry_type VARCHAR(100),
    nationality VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_email (email),
    INDEX idx_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ====================================================================
-- Step 3: Create Posts Table
-- ====================================================================

CREATE TABLE IF NOT EXISTS posts (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    author_name VARCHAR(255),
    author_role VARCHAR(50),
    content LONGTEXT,
    image_url LONGTEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_author (author_name),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ====================================================================
-- Step 4: Create Projects Table
-- ====================================================================

CREATE TABLE IF NOT EXISTS projects (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    project_name VARCHAR(255) NOT NULL,
    description VARCHAR(1000),
    ppt_url LONGTEXT,
    video_url LONGTEXT,
    verification_email_url LONGTEXT,
    required_funding DECIMAL(10,2),
    status VARCHAR(50) DEFAULT 'PENDING',
    project_category VARCHAR(100),
    github_link VARCHAR(500),
    team_size VARCHAR(50),
    student_id BIGINT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_student_id (student_id),
    INDEX idx_status (status),
    INDEX idx_category (project_category),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ====================================================================
-- Step 5: Create Sample Data (Optional - Comment out if not needed)
-- ====================================================================

-- Insert sample users
INSERT INTO users (full_name, email, password, role, college_name, company_name)
VALUES 
    ('John Student', 'john@college.edu', 'password123', 'STUDENT', 'Tech University', NULL),
    ('Tech Corp', 'hr@techcorp.com', 'password123', 'COMPANY', NULL, 'Tech Corp Solutions'),
    ('Jane Developer', 'jane@college.edu', 'password123', 'STUDENT', 'Engineering Institute', NULL)
ON DUPLICATE KEY UPDATE email=email;

-- Insert sample posts
INSERT INTO posts (author_name, author_role, content, image_url)
VALUES 
    ('John Student', 'STUDENT', 'Just launched my new AI project!', NULL),
    ('Jane Developer', 'STUDENT', 'Web3 integration is now live', NULL);

-- ====================================================================
-- Verification Queries
-- ====================================================================

-- Verify database was created
SELECT 'Database created successfully' AS status;

-- Verify tables
SHOW TABLES;

-- Verify structure
DESC users;
DESC posts;
DESC projects;

-- Count records
SELECT 
    'users' as table_name, COUNT(*) as record_count FROM users
UNION ALL
SELECT 'posts' as table_name, COUNT(*) as record_count FROM posts
UNION ALL
SELECT 'projects' as table_name, COUNT(*) as record_count FROM projects;

-- ====================================================================
-- Backup Script (Uncomment to use)
-- ====================================================================
-- To backup this database:
-- mysqldump -u root -p esa_db > esa_db_backup.sql
--
-- To restore from backup:
-- mysql -u root -p esa_db < esa_db_backup.sql

-- ====================================================================
-- Cleanup Script (if you want to reset everything - CAREFUL!)
-- ====================================================================
-- DROP DATABASE esa_db;  -- CAREFUL: This deletes everything!

-- ====================================================================
-- Setup Complete!
-- ====================================================================
-- The database is now ready for the ESA application
-- Users table: 3 sample users
-- Posts table: 2 sample posts
-- Projects table: Ready for submissions
