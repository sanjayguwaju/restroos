package com.restroos.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.restroos.config.RedisPubSubConfig;
import com.restroos.dto.notification.NotificationResponse;
import com.restroos.dto.notification.RedisNotificationPayload;
import com.restroos.entity.Notification;
import com.restroos.entity.User;
import com.restroos.enums.Role;
import com.restroos.enums.StaffType;
import com.restroos.exception.ResourceNotFoundException;
import com.restroos.repository.NotificationRepository;
import com.restroos.security.CustomUserDetails;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final StringRedisTemplate stringRedisTemplate;
    private final ObjectMapper objectMapper;

    @Transactional
    public void notifyStaffType(StaffType staffType, String title, String message) {
        Notification saved = notificationRepository.save(Notification.builder()
                .recipientRole(Role.STAFF)
                .recipientStaffType(staffType)
                .title(title)
                .message(message)
                .build());
        publishToRedis(saved);
    }

    @Transactional
    public void notifyUser(User user, String title, String message) {
        if (user == null) return;
        Notification saved = notificationRepository.save(Notification.builder()
                .recipientUser(user)
                .title(title)
                .message(message)
                .build());
        publishToRedis(saved);
    }

    private void publishToRedis(Notification n) {
        try {
            RedisNotificationPayload payload = RedisNotificationPayload.builder()
                    .id(n.getId())
                    .recipientUserId(n.getRecipientUser() != null ? n.getRecipientUser().getId() : null)
                    .recipientRole(n.getRecipientRole())
                    .recipientStaffType(n.getRecipientStaffType())
                    .title(n.getTitle())
                    .message(n.getMessage())
                    .createdAt(n.getCreatedAt() != null ? n.getCreatedAt().toString() : null)
                    .build();
            stringRedisTemplate.convertAndSend(
                    RedisPubSubConfig.NOTIFICATION_TOPIC,
                    objectMapper.writeValueAsString(payload)
            );
        } catch (Exception ex) {
            log.warn("Redis publish failed (notification saved in DB): {}", ex.getMessage());
        }
    }

    @Transactional(readOnly = true)
    public List<NotificationResponse> getMyNotifications(Authentication auth) {
        return resolveNotifications(auth).stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public long getUnreadCount(Authentication auth) {
        return resolveNotifications(auth).stream().filter(n -> !n.isReadFlag()).count();
    }

    @Transactional
    public NotificationResponse markAsRead(Long id) {
        Notification n = notificationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found"));
        n.setReadFlag(true);
        return toResponse(notificationRepository.save(n));
    }

    private List<Notification> resolveNotifications(Authentication auth) {
        if (auth.getPrincipal() instanceof CustomUserDetails details) {
            if (details.getRole() == Role.STAFF && details.getStaffType() != null) {
                return notificationRepository.findTop20ByRecipientRoleAndRecipientStaffTypeOrderByCreatedAtDesc(
                        Role.STAFF, details.getStaffType());
            }
            if (details.getRole() == Role.ADMIN) {
                return notificationRepository.findTop20ByRecipientRoleOrderByCreatedAtDesc(Role.STAFF);
            }
            return notificationRepository.findTop20ByRecipientUserIdOrderByCreatedAtDesc(details.getId());
        }
        return List.of();
    }

    private NotificationResponse toResponse(Notification n) {
        return NotificationResponse.builder()
                .id(n.getId())
                .title(n.getTitle())
                .message(n.getMessage())
                .read(n.isReadFlag())
                .createdAt(n.getCreatedAt())
                .build();
    }
}
