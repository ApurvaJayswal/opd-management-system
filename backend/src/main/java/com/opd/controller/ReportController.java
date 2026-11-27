package com.opd.controller;

import com.opd.dto.DoctorAppointmentCountDTO;
import com.opd.dto.GenderDistributionDTO;
import com.opd.dto.TodaySummaryDTO;
import com.opd.service.ReportService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/reports")
@RequiredArgsConstructor
public class ReportController {

    private final ReportService reportService;

    @GetMapping("/today-summary")
    public ResponseEntity<TodaySummaryDTO> getTodaySummary() {
        return ResponseEntity.ok(reportService.getTodaySummary());
    }

    @GetMapping("/doctor-wise")
    public ResponseEntity<List<DoctorAppointmentCountDTO>> getDoctorWise() {
        return ResponseEntity.ok(reportService.getDoctorWiseAppointments());
    }

    @GetMapping("/gender-distribution")
    public ResponseEntity<List<GenderDistributionDTO>> getGenderDistribution() {
        return ResponseEntity.ok(reportService.getGenderDistribution());
    }
}
