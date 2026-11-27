package com.opd.repository;

import com.opd.dto.DoctorAppointmentCountDTO;
import com.opd.entity.Appointment;
import com.opd.entity.AppointmentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface AppointmentRepository extends JpaRepository<Appointment, Long> {

    @Query("SELECT COUNT(a) > 0 FROM Appointment a WHERE a.doctor.id = :doctorId " +
           "AND a.dateTime = :dateTime AND a.status != 'CANCELLED'")
    boolean existsByDoctorIdAndDateTimeAndNotCancelled(@Param("doctorId") Long doctorId,
                                                      @Param("dateTime") LocalDateTime dateTime);

    @Query("SELECT a FROM Appointment a " +
           "JOIN FETCH a.patient p " +
           "JOIN FETCH a.doctor d " +
           "WHERE a.dateTime >= :startOfDay AND a.dateTime <= :endOfDay " +
           "ORDER BY a.dateTime ASC")
    List<Appointment> findTodayAppointments(@Param("startOfDay") LocalDateTime startOfDay,
                                           @Param("endOfDay") LocalDateTime endOfDay);

    long countByDateTimeBetween(LocalDateTime start, LocalDateTime end);

    long countByDateTimeBetweenAndStatus(LocalDateTime start, LocalDateTime end, AppointmentStatus status);

    @Query("SELECT new com.opd.dto.DoctorAppointmentCountDTO(d.id, d.fullName, COUNT(a)) " +
           "FROM Appointment a JOIN a.doctor d " +
           "GROUP BY d.id, d.fullName")
    List<DoctorAppointmentCountDTO> getDoctorWiseAppointmentCounts();
}
