package com.restroos.repository;

import com.restroos.entity.Notification;
import com.restroos.enums.Role;
import com.restroos.enums.StaffType;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface NotificationRepository extends JpaRepository<Notification, Long> {
    List<Notification> findTop20ByRecipientUserIdOrderByCreatedAtDesc(Long userId);
    List<Notification> findTop20ByRecipientRoleAndRecipientStaffTypeOrderByCreatedAtDesc(Role role, StaffType staffType);
    List<Notification> findTop20ByRecipientRoleOrderByCreatedAtDesc(Role role);
}
