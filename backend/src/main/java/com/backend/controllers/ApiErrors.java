package com.backend.controllers;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.ErrorResponse;

import java.util.Map;

@RestControllerAdvice
public class ApiErrors {
    private ResponseEntity<?> error(int code, String message) {
        return ResponseEntity.status(code).body(Map.of("message",message));
    }

    @ExceptionHandler(ResponseStatusException.class)
    ResponseEntity<?> status(ResponseStatusException ex) {
        return error(ex.getStatusCode().value(), ex.getReason() == null ? "Request failed." : ex.getReason());
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    ResponseEntity<?> invalid(MethodArgumentNotValidException ex) {
        return error(400, ex.getBindingResult().getAllErrors().getFirst().getDefaultMessage());
    }

    @ExceptionHandler(MaxUploadSizeExceededException.class)
    ResponseEntity<?> size() { return error(413,"Select a resume up to 3 MB."); }

    @ExceptionHandler(DataIntegrityViolationException.class)
    ResponseEntity<?> conflict() { return error(409,"Record already exists or could not be saved."); }

    @ExceptionHandler(Exception.class)
    ResponseEntity<?> other(Exception ex) {
        if (ex instanceof ErrorResponse response) return error(response.getStatusCode().value(),"Invalid request.");
        if (ex instanceof org.springframework.http.converter.HttpMessageNotReadableException)
            return error(400,"Invalid request body.");
        return error(500,"Could not complete the request. Please retry.");
    }
}
