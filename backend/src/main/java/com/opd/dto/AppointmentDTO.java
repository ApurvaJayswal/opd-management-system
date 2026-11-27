package com.opd.dto;

import com.opd.entity.AppointmentStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AppointmentDTO {
    private Long id;
    private Long patientId;
    private String patientName;
    private String patientPhone;
    private Integer patientAge;
    private String patientGender;
    private Long doctorId;
    private String doctorName;
    private LocalDateTime dateTime;
    private AppointmentStatus status;
    private Boolean hasConsultation;
}
