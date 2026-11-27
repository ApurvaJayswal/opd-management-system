package com.opd.service;

import com.opd.dto.PatientDTO;
import com.opd.entity.Patient;
import com.opd.exception.ResourceConflictException;
import com.opd.exception.ResourceNotFoundException;
import com.opd.repository.PatientRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class PatientService {

    private final PatientRepository patientRepository;

    @Transactional
    public PatientDTO registerPatient(PatientDTO dto) {
        if (patientRepository.existsByPhone(dto.getPhone())) {
            throw new ResourceConflictException("Patient with phone number " + dto.getPhone() + " already exists");
        }

        Patient patient = Patient.builder()
                .name(dto.getName().trim())
                .gender(dto.getGender())
                .age(dto.getAge())
                .phone(dto.getPhone().trim())
                .build();

        Patient saved = patientRepository.save(patient);
        return mapToDTO(saved);
    }

    @Transactional(readOnly = true)
    public Page<PatientDTO> searchPatients(String search, Pageable pageable) {
        return patientRepository.searchPatients(search, pageable).map(this::mapToDTO);
    }

    @Transactional(readOnly = true)
    public PatientDTO getPatientById(Long id) {
        Patient patient = patientRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found with id: " + id));
        return mapToDTO(patient);
    }

    private PatientDTO mapToDTO(Patient p) {
        return PatientDTO.builder()
                .id(p.getId())
                .name(p.getName())
                .gender(p.getGender())
                .age(p.getAge())
                .phone(p.getPhone())
                .createdAt(p.getCreatedAt())
                .build();
    }
}
