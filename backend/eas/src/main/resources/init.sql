-- Initialize ESA Database
-- Run once on first startup

CREATE DATABASE IF NOT EXISTS esa_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE esa_db;

-- Tables will be created automatically by Hibernate after this via JPA entities
