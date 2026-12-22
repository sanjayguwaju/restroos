package com.restroos.service;

import com.restroos.dto.user.UpdateProfileRequest;
import com.restroos.dto.user.UserResponse;
import com.restroos.entity.StaffProfile;
import com.restroos.entity.User;
import com.restroos.enums.Role;
import com.restroos.enums.StaffType;
import com.restroos.exception.ResourceNotFoundException;
import com.restroos.repository.StaffProfileRepository;
import com.restroos.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final StaffProfileRepository staffProfileRepository;

    @Transactional(readOnly = true)
    public UserResponse getMyProfile(String email) {
        User user = getByEmailOrThrow(email);
        return toUserResponse(user);
    }

    @Transactional
    public UserResponse updateMyProfile(String email, UpdateProfileRequest request) {
        User user = getByEmailOrThrow(email);
        user.setFullName(request.getFullName().trim());
        user.setPhone(request.getPhone() != null ? request.getPhone().trim() : null);
        return toUserResponse(userRepository.save(user));
    }

    public User getByEmailOrThrow(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    public UserResponse toUserResponse(User user) {
        StaffType staffType = null;
        if (user.getRole() == Role.STAFF) {
            staffType = staffProfileRepository.findByUserId(user.getId())
                    .map(StaffProfile::getStaffType)
                    .orElse(null);
        }

        return UserResponse.builder()
                .id(user.getId())
                .fullName(user.getFullName())
                .email(user.getEmail())
                .phone(user.getPhone())
                .role(user.getRole())
                .staffType(staffType)
                .active(user.isActive())
                .createdAt(user.getCreatedAt())
                .build();
    }
}
