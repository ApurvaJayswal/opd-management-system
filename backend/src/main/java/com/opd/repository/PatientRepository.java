package com.opd.repository;

import com.opd.dto.GenderDistributionDTO;
import com.opd.entity.Patient;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PatientRepository extends JpaRepository<Patient, Long> {
    Optional<Patient> findByPhone(String phone);
    boolean existsByPhone(String phone);

    @Query("SELECT p FROM Patient p WHERE " +
           "(:search IS NULL OR :search = '' OR " +
           "LOWER(p.name) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "p.phone LIKE CONCAT('%', :search, '%'))")
    Page<Patient> searchPatients(@Param("search") String search, Pageable pageable);

    @Query("SELECT new com.opd.dto.GenderDistributionDTO(p.gender, COUNT(p)) " +
           "FROM Patient p GROUP BY p.gender")
    List<GenderDistributionDTO> getGenderDistribution();
}
