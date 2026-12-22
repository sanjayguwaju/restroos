package com.restroos.dto.user;

import com.restroos.enums.Role;
import com.restroos.enums.StaffType;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

/**
 * Safe user DTO returned to clients — never includes password.
 */
@Getter
@Builder
public class UserResponse {
    private Long id;
    private String fullName;
    private String email;
    private String phone;
    private Role role;
    private StaffType staffType;
    private boolean active;
    private LocalDateTime createdAt;
}
