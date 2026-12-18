package com.backend.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.util.UUID;
import java.util.List;
import java.time.LocalDateTime;

@Entity
@Table(name = "resume_analysis")
@Data
@AllArgsConstructor
@NoArgsConstructor
public class ResumeAnalysis {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @OneToOne
    @JoinColumn(name = "resume_id", nullable = false, unique = true)
    private Resume resume;

    @Column(columnDefinition = "text")
    private String profileJson;

    @ElementCollection
    private List<String> skills;

    private Integer experienceInMonths;

    private String education;

    private String seniority;

    @ElementCollection
    private List<String> suitableRoles;

    @ElementCollection
    private List<String> searchKeywords;

    @CreationTimestamp
    private LocalDateTime createdAt;
}