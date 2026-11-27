package com.opd.service;

import com.opd.dto.DoctorAppointmentCountDTO;
import com.opd.dto.GenderDistributionDTO;
import com.opd.dto.TodaySummaryDTO;
import com.opd.entity.AppointmentStatus;
import com.opd.repository.AppointmentRepository;
import com.opd.repository.PatientRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ReportService {

    private final AppointmentRepository appointmentRepository;
    private final PatientRepository patientRepository;

    @Transactional(readOnly = true)
    public TodaySummaryDTO getTodaySummary() {
        LocalDateTime startOfDay = LocalDate.now().atStartOfDay();
        LocalDateTime endOfDay = LocalDate.now().atTime(LocalTime.MAX);

        long total = appointmentRepository.countByDateTimeBetween(startOfDay, endOfDay);
        long completed = appointmentRepository.countByDateTimeBetweenAndStatus(startOfDay, endOfDay, AppointmentStatus.COMPLETED);
        long pending = appointmentRepository.countByDateTimeBetweenAndStatus(startOfDay, endOfDay, AppointmentStatus.BOOKED);
        long cancelled = appointmentRepository.countByDateTimeBetweenAndStatus(startOfDay, endOfDay, AppointmentStatus.CANCELLED);

        return TodaySummaryDTO.builder()
                .total(total)
                .completed(completed)
                .pending(pending)
                .cancelled(cancelled)
                .build();
    }

    @Transactional(readOnly = true)
    public List<DoctorAppointmentCountDTO> getDoctorWiseAppointments() {
        return appointmentRepository.getDoctorWiseAppointmentCounts();
    }

    @Transactional(readOnly = true)
    public List<GenderDistributionDTO> getGenderDistribution() {
        return patientRepository.getGenderDistribution();
    }
}
