package com.backend.repository;

import com.backend.entity.ResumeAnalysis;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.UUID;
import java.util.Optional;

@Repository
public interface ResumeAnalysisRepository
        extends JpaRepository<ResumeAnalysis, UUID> {

    Optional<ResumeAnalysis> findByResume_Id(UUID resumeId);
}