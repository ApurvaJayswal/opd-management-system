package com.opd.repository;

import com.opd.entity.Consultation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ConsultationRepository extends JpaRepository<Consultation, Long> {
    Optional<Consultation> findByAppointmentId(Long appointmentId);

    @Query("SELECT c FROM Consultation c " +
           "JOIN FETCH c.appointment a " +
           "JOIN FETCH a.doctor d " +
           "WHERE a.patient.id = :patientId AND c.completedAt IS NOT NULL " +
           "ORDER BY c.completedAt DESC")
    List<Consultation> findCompletedByPatientId(@Param("patientId") Long patientId);
}
