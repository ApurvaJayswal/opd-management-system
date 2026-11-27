package com.opd.service;

import com.opd.config.security.JwtUtils;
import com.opd.dto.AuthResponse;
import com.opd.dto.DoctorDTO;
import com.opd.dto.LoginRequest;
import com.opd.entity.Role;
import com.opd.entity.User;
import com.opd.exception.ResourceNotFoundException;
import com.opd.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    private final JwtUtils jwtUtils;

    public AuthResponse login(LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getUsername(), request.getPassword())
        );

        UserDetails userDetails = (UserDetails) authentication.getPrincipal();
        User user = userRepository.findByUsername(userDetails.getUsername())
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userDetails.getUsername()));

        String token = jwtUtils.generateToken(userDetails, user.getRole().name());

        return AuthResponse.builder()
                .token(token)
                .username(user.getUsername())
                .fullName(user.getFullName())
                .role(user.getRole().name())
                .build();
    }

    public List<DoctorDTO> getDoctors() {
        return userRepository.findByRole(Role.DOCTOR).stream()
                .map(d -> DoctorDTO.builder()
                        .id(d.getId())
                        .username(d.getUsername())
                        .fullName(d.getFullName())
                        .build())
                .collect(Collectors.toList());
    }
}
