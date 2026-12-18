package com.backend.service;

import org.apache.tika.Tika;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.InputStream;


// to handle the extracted text from the service.
@Service
public class ResumeParser {
    private final Tika tika = new Tika();

    public String extractText(MultipartFile file) {

        try (InputStream inputStream = file.getInputStream()) {

            return tika.parseToString(inputStream);

        } catch (Exception e) {

            throw new RuntimeException(
                    "Failed to read resume", e
            );
        }
    }
}
