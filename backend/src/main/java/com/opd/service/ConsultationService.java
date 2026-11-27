package com.opd.service;

import com.opd.dto.ConsultationDTO;
import com.opd.entity.Appointment;
import com.opd.entity.AppointmentStatus;
import com.opd.entity.Consultation;
import com.opd.exception.BadRequestException;
import com.opd.exception.ResourceNotFoundException;
import com.opd.repository.AppointmentRepository;
import com.opd.repository.ConsultationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ConsultationService {

    private final ConsultationRepository consultationRepository;
    private final AppointmentRepository appointmentRepository;

    @Transactional(readOnly = true)
    public ConsultationDTO getConsultationByAppointmentId(Long appointmentId) {
        return consultationRepository.findByAppointmentId(appointmentId)
                .map(this::mapToDTO)
                .orElse(null);
    }

    @Transactional
    public ConsultationDTO saveDraft(Long appointmentId, ConsultationDTO dto) {
        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found with id: " + appointmentId));

        if (appointment.getStatus() == AppointmentStatus.COMPLETED) {
            throw new BadRequestException("Consultation is already completed and is read-only");
        }
        if (appointment.getStatus() == AppointmentStatus.CANCELLED) {
            throw new BadRequestException("Cannot create or update consultation for a cancelled appointment");
        }

        Consultation consultation = consultationRepository.findByAppointmentId(appointmentId)
                .orElse(Consultation.builder().appointment(appointment).build());

        consultation.setBloodPressure(dto.getBloodPressure());
        consultation.setTemperature(dto.getTemperature());
        consultation.setNotes(dto.getNotes());

        Consultation saved = consultationRepository.save(consultation);
        return mapToDTO(saved);
    }

    @Transactional
    public ConsultationDTO completeConsultation(Long appointmentId, ConsultationDTO dto) {
        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found with id: " + appointmentId));

        if (appointment.getStatus() == AppointmentStatus.COMPLETED) {
            throw new BadRequestException("Consultation is already completed and cannot be re-submitted");
        }
        if (appointment.getStatus() == AppointmentStatus.CANCELLED) {
            throw new BadRequestException("Cannot complete consultation for a cancelled appointment");
        }

        Consultation consultation = consultationRepository.findByAppointmentId(appointmentId)
                .orElse(Consultation.builder().appointment(appointment).build());

        consultation.setBloodPressure(dto.getBloodPressure());
        consultation.setTemperature(dto.getTemperature());
        consultation.setNotes(dto.getNotes());
        consultation.setCompletedAt(LocalDateTime.now());

        // Update appointment status to COMPLETED
        appointment.setStatus(AppointmentStatus.COMPLETED);
        appointmentRepository.save(appointment);

        Consultation saved = consultationRepository.save(consultation);
        return mapToDTO(saved);
    }

    @Transactional(readOnly = true)
    public List<ConsultationDTO> getCompletedConsultationsByPatient(Long patientId) {
        return consultationRepository.findCompletedByPatientId(patientId)
                .stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    private ConsultationDTO mapToDTO(Consultation c) {
        return ConsultationDTO.builder()
                .id(c.getId())
                .appointmentId(c.getAppointment().getId())
                .bloodPressure(c.getBloodPressure())
                .temperature(c.getTemperature())
                .notes(c.getNotes())
                .completedAt(c.getCompletedAt())
                .isCompleted(c.getCompletedAt() != null)
                .appointmentDateTime(c.getAppointment().getDateTime())
                .doctorName(c.getAppointment().getDoctor().getFullName())
                .build();
    }
}
