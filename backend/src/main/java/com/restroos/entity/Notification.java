package com.restroos.entity;

import com.restroos.enums.Role;
import com.restroos.enums.StaffType;
import jakarta.persistence.*;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Entity
@Table(name = "notifications")
public class Notification extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "recipient_user_id")
    private User recipientUser;

    @Enumerated(EnumType.STRING)
    @Column(name = "recipient_role", length = 20)
    private Role recipientRole;

    @Enumerated(EnumType.STRING)
    @Column(name = "recipient_staff_type", length = 20)
    private StaffType recipientStaffType;

    @Column(nullable = false, length = 120)
    private String title;

    @Column(nullable = false, length = 300)
    private String message;

    @Builder.Default
    @Column(name = "is_read", nullable = false)
    private boolean readFlag = false;
}
