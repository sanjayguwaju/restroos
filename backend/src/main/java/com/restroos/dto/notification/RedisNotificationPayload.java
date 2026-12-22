package com.restroos.dto.notification;

import com.restroos.enums.Role;
import com.restroos.enums.StaffType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RedisNotificationPayload {
    private Long id;
    private Long recipientUserId;
    private Role recipientRole;
    private StaffType recipientStaffType;
    private String title;
    private String message;
    private String createdAt;
}
