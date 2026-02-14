package com.devopstitans.esa.model;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "users")
@Data
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "full_name")
    private String fullName;

    @Column(unique = true)
    private String email;

    private String password;
    private String role;

    @Column(name = "college_name")
    private String collegeName;

    @Column(name = "registration_number")
    private String registrationNumber;

    @Column(name = "company_name")
    private String companyName;

    @Column(name = "company_location")
    private String companyLocation;

    @Column(name = "core_domain")
    private String coreDomain;

    @Column(name = "hiring_description", columnDefinition = "TEXT")
    private String hiringDescription;

    @Column(name = "company_goals", columnDefinition = "TEXT")
    private String companyGoals;
    
    // Add these if you want to use the other fields shown in your image
    private Integer age;
    private String bio;
    @Column(name = "industry_type")
    private String industryType;
    private String nationality;
}