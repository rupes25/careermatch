package com.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class ResumeViewRes {
    private String fileName;
    private String url;
    private String previewText;
}
