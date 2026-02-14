package com.devopstitans.esa.model;

import jakarta.persistence.*;
import lombok.Data;
import java.math.BigDecimal;

@Entity
@Table(name = "projects")
@Data
public class Project {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String projectName;

    @Column(length = 1000) // Approx 150 words
    private String description;

    // Links to files stored on Cloudinary
    private String pptUrl;
    private String videoUrl;
    private String verificationEmailUrl; // Proof for the company

    @Column(precision = 10, scale = 2)
    private BigDecimal requiredFunding;

    // Status helps the company filter projects
    // Types: PENDING, VERIFIED, FUNDED
    private String status = "PENDING";

    // --- ESSENTIAL EXTRAS FOR COMPANIES ---
    private String projectCategory; // e.g., AI, Web3, Sustainability
    private String githubLink;      // Companies love to see the code!
    private String teamSize;
    private String venue;           // Location/venue for the project

    @Column(columnDefinition = "TEXT")
    private String techStack;       // Auto-extracted keywords from analysis

    // Connects this project to the Student (User)
    @ManyToOne
    @JoinColumn(name = "student_id", nullable = false)
    private User student;
}