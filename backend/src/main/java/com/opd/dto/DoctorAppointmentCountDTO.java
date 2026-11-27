package com.opd.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DoctorAppointmentCountDTO {
    private Long doctorId;
    private String doctorName;
    private Long count;
}
