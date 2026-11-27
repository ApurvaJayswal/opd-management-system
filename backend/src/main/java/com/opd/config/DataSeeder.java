package com.opd.config;

import com.opd.entity.*;
import com.opd.repository.AppointmentRepository;
import com.opd.repository.PatientRepository;
import com.opd.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.Arrays;
import java.util.List;

@Configuration
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PatientRepository patientRepository;
    private final AppointmentRepository appointmentRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        seedUsers();
        seedPatients();
        seedAppointments();
    }

    private void seedUsers() {
        if (!userRepository.existsByUsername("admin")) {
            userRepository.save(User.builder()
                    .username("admin")
                    .password(passwordEncoder.encode("admin123"))
                    .role(Role.ADMIN)
                    .fullName("Hospital Admin")
                    .build());
        }

        if (!userRepository.existsByUsername("reception")) {
            userRepository.save(User.builder()
                    .username("reception")
                    .password(passwordEncoder.encode("reception123"))
                    .role(Role.RECEPTIONIST)
                    .fullName("Front Desk Receptionist")
                    .build());
        }

        if (!userRepository.existsByUsername("dr.sharma")) {
            userRepository.save(User.builder()
                    .username("dr.sharma")
                    .password(passwordEncoder.encode("doctor123"))
                    .role(Role.DOCTOR)
                    .fullName("Dr. Rajesh Sharma (General Medicine)")
                    .build());
        }

        if (!userRepository.existsByUsername("dr.verma")) {
            userRepository.save(User.builder()
                    .username("dr.verma")
                    .password(passwordEncoder.encode("doctor123"))
                    .role(Role.DOCTOR)
                    .fullName("Dr. Priya Verma (Cardiologist)")
                    .build());
        }
    }

    private void seedPatients() {
        if (patientRepository.count() == 0) {
            List<Patient> patients = Arrays.asList(
                    Patient.builder().name("Amit Kumar").gender("Male").age(32).phone("9876543210").build(),
                    Patient.builder().name("Sunita Rao").gender("Female").age(45).phone("9876543211").build(),
                    Patient.builder().name("Rohan Mehta").gender("Male").age(22).phone("9876543212").build(),
                    Patient.builder().name("Ananya Singh").gender("Female").age(28).phone("9876543213").build(),
                    Patient.builder().name("Kavita Nair").gender("Female").age(58).phone("9876543214").build()
            );
            patientRepository.saveAll(patients);
        }
    }

    private void seedAppointments() {
        if (appointmentRepository.count() == 0) {
            User drSharma = userRepository.findByUsername("dr.sharma").orElse(null);
            User drVerma = userRepository.findByUsername("dr.verma").orElse(null);
            List<Patient> patients = patientRepository.findAll();

            if (drSharma != null && patients.size() >= 3) {
                LocalDate today = LocalDate.now();
                Appointment a1 = Appointment.builder()
                        .patient(patients.get(0))
                        .doctor(drSharma)
                        .dateTime(LocalDateTime.of(today, LocalTime.of(10, 0)))
                        .status(AppointmentStatus.BOOKED)
                        .build();

                Appointment a2 = Appointment.builder()
                        .patient(patients.get(1))
                        .doctor(drSharma)
                        .dateTime(LocalDateTime.of(today, LocalTime.of(11, 30)))
                        .status(AppointmentStatus.BOOKED)
                        .build();

                Appointment a3 = Appointment.builder()
                        .patient(patients.get(2))
                        .doctor(drVerma != null ? drVerma : drSharma)
                        .dateTime(LocalDateTime.of(today, LocalTime.of(14, 0)))
                        .status(AppointmentStatus.BOOKED)
                        .build();

                appointmentRepository.saveAll(Arrays.asList(a1, a2, a3));
            }
        }
    }
}
