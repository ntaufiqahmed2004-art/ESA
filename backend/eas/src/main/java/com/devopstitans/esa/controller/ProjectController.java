package com.devopstitans.esa.controller;

import com.devopstitans.esa.model.Project;
import com.devopstitans.esa.model.User;
import com.devopstitans.esa.repository.ProjectRepository;
import com.devopstitans.esa.repository.UserRepository;
import com.devopstitans.esa.service.FileUploadService;
import com.devopstitans.esa.service.KeywordExtractionService;
import com.devopstitans.esa.service.MessageService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.math.BigDecimal;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.util.List;

@RestController
@RequestMapping("/api/projects")
@CrossOrigin(origins = {"http://localhost:5173","http://localhost:5174", "http://localhost:3000"})
public class ProjectController {

    private static final Logger logger = LoggerFactory.getLogger(ProjectController.class);

    @Autowired
    private ProjectRepository projectRepository;

    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private FileUploadService fileUploadService;

    @Autowired
    private KeywordExtractionService keywordExtractionService;

    @Autowired
    private MessageService messageService;

    @GetMapping
    public List<Project> list() {
        return projectRepository.findAll();
    }

    @PostMapping
    public ResponseEntity<?> create(@RequestBody Project incoming) {
        try {
            logger.info("Create project request received: name='{}' requiredFunding='{}' studentPresent={}",
                    incoming.getProjectName(), incoming.getRequiredFunding(), incoming.getStudent() != null);
            if (incoming.getStudent() != null) {
                logger.info("Incoming student id: {}", incoming.getStudent().getId());
            }
            // Require a student id to be provided so DB relation isn't violated
            if (incoming.getStudent() == null || incoming.getStudent().getId() == null) {
                logger.warn("Bad request: student id is missing in payload");
                return ResponseEntity.badRequest().body("student id is required");
            }

            Long uid = incoming.getStudent().getId();
            User user = userRepository.findById(uid).orElse(null);
            if (user == null) {
                return ResponseEntity.badRequest().body("student not found for id=" + uid);
            }
            incoming.setStudent(user);

            Project saved = projectRepository.save(incoming);
            return ResponseEntity.ok(saved);
        } catch (org.springframework.dao.DataIntegrityViolationException dive) {
            return ResponseEntity.status(400).body("Data integrity violation: " + dive.getMessage());
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Failed to save project: " + e.getMessage());
        }
    }

    // Accept multipart/form-data so frontend can send files and fields and backend will upload locally
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> createMultipart(
            @RequestParam String projectName,
            @RequestParam(required = false) String description,
            @RequestParam(required = false) String teamSize,
            @RequestParam(required = false) String venue,
            @RequestParam(required = false) String githubLink,
            @RequestParam(required = false) String projectCategory,
            @RequestParam(required = false) String requiredFunding,
            @RequestParam Long studentId,
            @RequestPart(required = false) MultipartFile ppt,
            @RequestPart(required = false) MultipartFile video,
            @RequestPart(required = false) MultipartFile verificationPdf
    ) {
        try {
            logger.info("Project submission received: projectName='{}', studentId={}, hasVideo={}", 
                projectName, studentId, video != null && !video.isEmpty());
            
            User user = userRepository.findById(studentId).orElse(null);
            if (user == null) {
                logger.warn("Student not found for id={}", studentId);
                return ResponseEntity.badRequest().body("student not found for id=" + studentId);
            }

            Project p = new Project();
            p.setProjectName(projectName);
            p.setDescription(description);
            p.setTeamSize(teamSize);
            p.setVenue(venue);
            p.setGithubLink(githubLink);
            p.setProjectCategory(projectCategory);
            if (requiredFunding != null && !requiredFunding.isBlank()) {
                p.setRequiredFunding(new BigDecimal(requiredFunding));
            }
            p.setStudent(user);

            // Upload files locally if provided
            if (ppt != null && !ppt.isEmpty()) {
                try {
                    String url = fileUploadService.uploadFile(ppt, "projects/ppt");
                    p.setPptUrl(url);
                    logger.info("PPT uploaded: {}", url);
                } catch (IOException e) {
                    logger.error("Error uploading PPT: {}", e.getMessage());
                    return ResponseEntity.status(500).body("Failed to upload PPT file: " + e.getMessage());
                }
            }
            if (video != null && !video.isEmpty()) {
                try {
                    String url = fileUploadService.uploadFile(video, "projects/videos");
                    p.setVideoUrl(url);
                    logger.info("Video uploaded: {}", url);
                } catch (IOException e) {
                    logger.error("Error uploading video: {}", e.getMessage());
                    return ResponseEntity.status(500).body("Failed to upload video file: " + e.getMessage());
                }
            }
            if (verificationPdf != null && !verificationPdf.isEmpty()) {
                try {
                    String url = fileUploadService.uploadFile(verificationPdf, "projects/pdfs");
                    p.setVerificationEmailUrl(url);
                    logger.info("PDF uploaded: {}", url);
                } catch (IOException e) {
                    logger.error("Error uploading PDF: {}", e.getMessage());
                    return ResponseEntity.status(500).body("Failed to upload PDF file: " + e.getMessage());
                }
            }

            // Extract keywords/tech stack from description and category
            String extractedKeywords = keywordExtractionService.extractKeywords(description, projectCategory);
            p.setTechStack(extractedKeywords);

            Project saved = projectRepository.save(p);
            logger.info("Project saved successfully with id={} and techStack={}", saved.getId(), extractedKeywords);
            return ResponseEntity.ok(saved);
        } catch (Exception e) {
            logger.error("Error saving project: {}", e.getMessage(), e);
            return ResponseEntity.status(500).body("Failed to save project (multipart): " + e.getMessage());
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> update(
            @PathVariable Long id,
            @RequestBody Project updated,
            @RequestParam(required = false) Long companyId,
            @RequestParam(required = false) String investmentAmount) {
        return projectRepository.findById(id).map(p -> {
            String previousStatus = p.getStatus();
            
            // Update allowed fields
            p.setProjectName(updated.getProjectName());
            p.setDescription(updated.getDescription());
            p.setRequiredFunding(updated.getRequiredFunding());
            p.setStatus(updated.getStatus());
            p.setProjectCategory(updated.getProjectCategory());
            p.setGithubLink(updated.getGithubLink());
            p.setPptUrl(updated.getPptUrl());
            p.setVideoUrl(updated.getVideoUrl());
            p.setTeamSize(updated.getTeamSize());
            p.setVenue(updated.getVenue());
            
            // Re-extract keywords if description or category changed
            if (updated.getDescription() != null || updated.getProjectCategory() != null) {
                String keywords = keywordExtractionService.extractKeywords(
                    updated.getDescription() != null ? updated.getDescription() : p.getDescription(),
                    updated.getProjectCategory() != null ? updated.getProjectCategory() : p.getProjectCategory()
                );
                p.setTechStack(keywords);
            }
            
            Project saved = projectRepository.save(p);
            
            // Send investment notification if status changed to FUNDED
            if (!previousStatus.equals("FUNDED") && saved.getStatus().equals("FUNDED") && companyId != null && investmentAmount != null) {
                try {
                    messageService.sendInvestmentNotification(saved.getId(), companyId, investmentAmount);
                    logger.info("Investment notification sent for project={} and company={}", saved.getId(), companyId);
                } catch (Exception e) {
                    logger.error("Failed to send investment notification: {}", e.getMessage());
                    // Don't fail the request if notification fails
                }
            }
            
            return ResponseEntity.ok(saved);
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        return projectRepository.findById(id).map(p -> {
            // Delete associated files
            if (p.getPptUrl() != null) {
                fileUploadService.deleteFile(p.getPptUrl());
            }
            if (p.getVideoUrl() != null) {
                fileUploadService.deleteFile(p.getVideoUrl());
            }
            if (p.getVerificationEmailUrl() != null) {
                fileUploadService.deleteFile(p.getVerificationEmailUrl());
            }
            projectRepository.delete(p);
            return ResponseEntity.ok("Project deleted successfully");
        }).orElse(ResponseEntity.status(404).body("Project not found"));
    }
}
