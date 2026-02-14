package com.devopstitans.esa.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(name = "messages")
@Data
public class Message {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "project_id", nullable = false)
    private Project project;

    @ManyToOne
    @JoinColumn(name = "company_id", nullable = false)
    private User company;

    @ManyToOne
    @JoinColumn(name = "student_id", nullable = false)
    private User student;

    @Column(columnDefinition = "TEXT")
    private String messageText;

    @Column(name = "sender_type")
    private String senderType; // "COMPANY" or "STUDENT"

    @Column(name = "sender_id")
    private Long senderId; // ID of the user who sent the message

    @Column(name = "investment_amount")
    private String investmentAmount; // null unless it's an investment message

    @Column(name = "is_investment_notification")
    private Boolean isInvestmentNotification = false; // true if it's an investment alert

    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "is_read")
    private Boolean isRead = false;
}
