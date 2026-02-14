package com.devopstitans.esa.dto;

import lombok.Data;

@Data
public class UserDTO {
    private String fullName;
    private String email;
    private String password;
    private String role;
    private String collegeName;
    private String regNumber;
    private String companyName;
    private String companyLocation;
    private String coreDomain;
    private String hiringDescription;
    private String companyGoals;
}