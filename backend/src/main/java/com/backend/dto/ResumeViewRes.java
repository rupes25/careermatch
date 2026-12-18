package com.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import java.time.LocalDateTime;
import java.util.UUID;

@Data
@AllArgsConstructor
public class ResumeViewRes {
    private UUID resumeId;
    private String fileName, url, previewText, downloadUrl, contentType;
    private Long fileSize;
    private LocalDateTime createdAt;
    private String status;
    private ResumeAnalysisRes analysis;
}
