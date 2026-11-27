package com.opd.service;

import com.opd.dto.AppointmentCreateRequest;
import com.opd.dto.AppointmentDTO;
import com.opd.entity.Appointment;
import com.opd.entity.AppointmentStatus;
import com.opd.entity.Patient;
import com.opd.entity.Role;
import com.opd.entity.User;
import com.opd.exception.BadRequestException;
import com.opd.exception.ResourceConflictException;
import com.opd.exception.ResourceNotFoundException;
import com.opd.repository.AppointmentRepository;
import com.opd.repository.PatientRepository;
import com.opd.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AppointmentService {

    private final AppointmentRepository appointmentRepository;
    private final PatientRepository patientRepository;
    private final UserRepository userRepository;

    @Transactional
    public AppointmentDTO bookAppointment(AppointmentCreateRequest request) {
        if (request.getDateTime().isBefore(LocalDateTime.now())) {
            throw new BadRequestException("Appointment date and time cannot be in the past");
        }

        Patient patient = patientRepository.findById(request.getPatientId())
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found with id: " + request.getPatientId()));

        User doctor = userRepository.findById(request.getDoctorId())
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found with id: " + request.getDoctorId()));

        if (doctor.getRole() != Role.DOCTOR) {
            throw new BadRequestException("Selected user is not a doctor");
        }

        // Check if doctor already has an active appointment at the exact dateTime
        if (appointmentRepository.existsByDoctorIdAndDateTimeAndNotCancelled(doctor.getId(), request.getDateTime())) {
            throw new ResourceConflictException("Doctor " + doctor.getFullName() + " already has an appointment at " + request.getDateTime());
        }

        Appointment appointment = Appointment.builder()
                .patient(patient)
                .doctor(doctor)
                .dateTime(request.getDateTime())
                .status(AppointmentStatus.BOOKED)
                .build();

        Appointment saved = appointmentRepository.save(appointment);
        return mapToDTO(saved);
    }

    @Transactional(readOnly = true)
    public List<AppointmentDTO> getTodayAppointments() {
        LocalDateTime startOfDay = LocalDate.now().atStartOfDay();
        LocalDateTime endOfDay = LocalDate.now().atTime(LocalTime.MAX);

        return appointmentRepository.findTodayAppointments(startOfDay, endOfDay)
                .stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public AppointmentDTO cancelAppointment(Long id) {
        Appointment appointment = appointmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found with id: " + id));

        if (appointment.getStatus() == AppointmentStatus.COMPLETED) {
            throw new BadRequestException("Cannot cancel an appointment that is already completed");
        }

        appointment.setStatus(AppointmentStatus.CANCELLED);
        Appointment updated = appointmentRepository.save(appointment);
        return mapToDTO(updated);
    }

    @Transactional(readOnly = true)
    public AppointmentDTO getAppointmentById(Long id) {
        Appointment appointment = appointmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found with id: " + id));
        return mapToDTO(appointment);
    }

    public AppointmentDTO mapToDTO(Appointment a) {
        return AppointmentDTO.builder()
                .id(a.getId())
                .patientId(a.getPatient().getId())
                .patientName(a.getPatient().getName())
                .patientPhone(a.getPatient().getPhone())
                .patientAge(a.getPatient().getAge())
                .patientGender(a.getPatient().getGender())
                .doctorId(a.getDoctor().getId())
                .doctorName(a.getDoctor().getFullName())
                .dateTime(a.getDateTime())
                .status(a.getStatus())
                .hasConsultation(a.getConsultation() != null)
                .build();
    }
}
