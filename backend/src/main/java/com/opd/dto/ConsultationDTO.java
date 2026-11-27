package com.opd.dto;

import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ConsultationDTO {
    private Long id;
    private Long appointmentId;

    @Pattern(regexp = "^([0-9]{2,3}/[0-9]{2,3})?$", message = "Blood pressure format should be like 120/80")
    private String bloodPressure;

    private Double temperature;

    @Size(max = 1000, message = "Notes cannot exceed 1000 characters")
    private String notes;

    private LocalDateTime completedAt;
    private Boolean isCompleted;
    private LocalDateTime appointmentDateTime;
    private String doctorName;
}
