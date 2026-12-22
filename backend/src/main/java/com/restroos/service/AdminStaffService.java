package com.restroos.service;

import com.restroos.dto.staff.CreateStaffRequest;
import com.restroos.dto.staff.StaffResponse;
import com.restroos.entity.StaffProfile;
import com.restroos.entity.User;
import com.restroos.enums.Role;
import com.restroos.exception.ConflictException;
import com.restroos.exception.ResourceNotFoundException;
import com.restroos.repository.StaffProfileRepository;
import com.restroos.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AdminStaffService {

    private final UserRepository userRepository;
    private final StaffProfileRepository staffProfileRepository;
    private final PasswordEncoder passwordEncoder;

    @Transactional(readOnly = true)
    public List<StaffResponse> getAllStaff() {
        return userRepository.findByRole(Role.STAFF).stream()
                .map(user -> {
                    StaffProfile profile = staffProfileRepository.findByUserId(user.getId()).orElse(null);
                    return toResponse(user, profile);
                })
                .toList();
    }

    @Transactional
    public StaffResponse createStaff(CreateStaffRequest request) {
        String email = request.getEmail().trim().toLowerCase();
        if (userRepository.existsByEmail(email)) {
            throw new ConflictException("An account with this email already exists");
        }

        String empCode = request.getEmployeeCode() != null && !request.getEmployeeCode().isBlank()
                ? request.getEmployeeCode().trim()
                : "EMP-" + System.currentTimeMillis() % 100000;

        if (staffProfileRepository.existsByEmployeeCode(empCode)) {
            throw new ConflictException("Employee code '" + empCode + "' already exists");
        }

        User user = User.builder()
                .fullName(request.getFullName().trim())
                .email(email)
                .password(passwordEncoder.encode(request.getPassword()))
                .phone(request.getPhone() != null ? request.getPhone().trim() : null)
                .role(Role.STAFF)
                .active(true)
                .build();
        User savedUser = userRepository.save(user);

        StaffProfile profile = StaffProfile.builder()
                .user(savedUser)
                .staffType(request.getStaffType())
                .employeeCode(empCode)
                .hireDate(LocalDate.now())
                .salary(request.getSalary())
                .build();
        StaffProfile savedProfile = staffProfileRepository.save(profile);

        return toResponse(savedUser, savedProfile);
    }

    @Transactional
    public StaffResponse toggleActive(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Staff user not found"));
        user.setActive(!user.isActive());
        User saved = userRepository.save(user);
        StaffProfile profile = staffProfileRepository.findByUserId(saved.getId()).orElse(null);
        return toResponse(saved, profile);
    }

    private StaffResponse toResponse(User user, StaffProfile profile) {
        return StaffResponse.builder()
                .id(user.getId())
                .fullName(user.getFullName())
                .email(user.getEmail())
                .phone(user.getPhone())
                .staffType(profile != null ? profile.getStaffType() : null)
                .employeeCode(profile != null ? profile.getEmployeeCode() : null)
                .hireDate(profile != null ? profile.getHireDate() : null)
                .salary(profile != null ? profile.getSalary() : null)
                .active(user.isActive())
                .build();
    }
}
