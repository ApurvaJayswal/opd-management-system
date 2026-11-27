package com.opd.controller;

import com.opd.dto.ConsultationDTO;
import com.opd.service.ConsultationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class ConsultationController {

    private final ConsultationService consultationService;

    @GetMapping("/appointments/{id}/consultation")
    public ResponseEntity<ConsultationDTO> getConsultation(@PathVariable Long id) {
        ConsultationDTO dto = consultationService.getConsultationByAppointmentId(id);
        return ResponseEntity.ok(dto);
    }

    @PutMapping("/appointments/{id}/consultation")
    public ResponseEntity<ConsultationDTO> saveDraft(
            @PathVariable Long id,
            @Valid @RequestBody ConsultationDTO dto
    ) {
        return ResponseEntity.ok(consultationService.saveDraft(id, dto));
    }

    @PostMapping("/appointments/{id}/consultation/complete")
    public ResponseEntity<ConsultationDTO> completeConsultation(
            @PathVariable Long id,
            @Valid @RequestBody ConsultationDTO dto
    ) {
        return ResponseEntity.ok(consultationService.completeConsultation(id, dto));
    }

    @GetMapping("/patients/{id}/consultations")
    public ResponseEntity<List<ConsultationDTO>> getCompletedConsultationsByPatient(@PathVariable Long id) {
        return ResponseEntity.ok(consultationService.getCompletedConsultationsByPatient(id));
    }
}
