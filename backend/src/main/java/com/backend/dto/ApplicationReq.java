package com.backend.dto;

import lombok.Data;
import jakarta.validation.constraints.NotNull;

@Data
public class ApplicationReq {
    public enum Status { APPLIED, INTERVIEW_SCHEDULED, UNDER_REVIEW, REJECTED, OFFER_RECEIVED, WITHDRAWN }
    @NotNull private Status status;
}
