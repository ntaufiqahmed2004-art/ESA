package com.devopstitans.esa.service;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Map;

//@Service  // DISABLED - Using FileUploadService with local file storage instead
public class CloudinaryService {

    @Autowired
    private Cloudinary cloudinary;

    public String uploadFile(MultipartFile file, String folderName) {
        try {
            Map uploadResult = cloudinary.uploader().upload(file.getBytes(), 
                ObjectUtils.asMap("resource_type", "auto", "folder", folderName));
            
            return uploadResult.get("url").toString(); // Returns the link to the file
        } catch (IOException e) {
            throw new RuntimeException("Cloudinary Upload Failed: " + e.getMessage());
        }
    }
}