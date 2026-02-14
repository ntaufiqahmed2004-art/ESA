package com.devopstitans.esa.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.UUID;

@Service
public class FileUploadService {

    @Value("${file.upload.dir}")
    private String uploadDir;

    @Value("${file.base.url}")
    private String baseUrl;

    /**
     * Uploads a file to the local file system
     * @param file The file to upload
     * @param folder The folder name (e.g., "projects", "posts")
     * @return The URL/path to the uploaded file
     */
    public String uploadFile(MultipartFile file, String folder) throws IOException {
        if (file == null || file.isEmpty()) {
            throw new IOException("File is empty");
        }

        // Create upload directory if it doesn't exist
        String uploadPath = uploadDir + folder;
        Path uploadPathDir = Paths.get(uploadPath);
        if (!Files.exists(uploadPathDir)) {
            Files.createDirectories(uploadPathDir);
        }

        // Generate unique filename
        String originalFilename = file.getOriginalFilename();
        String fileExtension = originalFilename != null ? originalFilename.substring(originalFilename.lastIndexOf(".")) : "";
        String uniqueFilename = UUID.randomUUID() + fileExtension;

        // Save file
        Path filePath = uploadPathDir.resolve(uniqueFilename);
        Files.write(filePath, file.getBytes());

        // Return the URL path
        return baseUrl + folder + "/" + uniqueFilename;
    }

    /**
     * Deletes a file from the local file system
     * @param fileUrl The file URL returned by uploadFile
     */
    public void deleteFile(String fileUrl) {
        try {
            // Extract the relative path from the URL
            String relativePath = fileUrl.replace(baseUrl, "");
            Path filePath = Paths.get(uploadDir + relativePath);
            if (Files.exists(filePath)) {
                Files.delete(filePath);
            }
        } catch (IOException e) {
            // Log the error but don't throw since file deletion is non-critical
            System.err.println("Error deleting file: " + e.getMessage());
        }
    }
}
