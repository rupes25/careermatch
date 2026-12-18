package com.backend.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "resumes")
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class Resume {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false)
    private String fileName;

    @Column(nullable = false, unique = true)
    private String s3Key;

    @Column(nullable = false)
    private Long fileSize;

    private String contentType;

    @CreationTimestamp
    private LocalDateTime createdAt;

//    to store the extracted text from the resume.
    @Column(columnDefinition = "TEXT")
    private String extractedText;

    @Column(length = 32)
    private String analysisStatus;
    private java.time.Instant consentAt;
}