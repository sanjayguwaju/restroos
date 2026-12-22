package com.restroos.service;

import com.restroos.dto.notification.NotificationResponse;
import com.restroos.dto.notification.RedisNotificationPayload;
import com.restroos.enums.Role;
import com.restroos.enums.StaffType;
import com.restroos.security.CustomUserDetails;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;

/**
 * Holds active SSE connections and pushes Redis Pub/Sub notifications in real time.
 */
@Slf4j
@Service
public class NotificationSseService {

    private record ClientSubscriber(Long userId, Role role, StaffType staffType, SseEmitter emitter) {}

    private final List<ClientSubscriber> subscribers = new CopyOnWriteArrayList<>();

    public SseEmitter subscribe(CustomUserDetails user) {
        SseEmitter emitter = new SseEmitter(0L); // no timeout
        ClientSubscriber sub = new ClientSubscriber(user.getId(), user.getRole(), user.getStaffType(), emitter);
        subscribers.add(sub);

        emitter.onCompletion(() -> subscribers.remove(sub));
        emitter.onTimeout(() -> subscribers.remove(sub));
        emitter.onError(e -> subscribers.remove(sub));

        try {
            emitter.send(SseEmitter.event().name("connected").data("Redis SSE stream connected"));
        } catch (IOException e) {
            subscribers.remove(sub);
        }
        return emitter;
    }

    public void dispatch(RedisNotificationPayload payload) {
        NotificationResponse dto = NotificationResponse.builder()
                .id(payload.getId())
                .title(payload.getTitle())
                .message(payload.getMessage())
                .read(false)
                .createdAt(LocalDateTime.now())
                .build();

        for (ClientSubscriber sub : subscribers) {
            if (matches(sub, payload)) {
                try {
                    sub.emitter().send(SseEmitter.event().name("notification").data(dto));
                } catch (IOException ex) {
                    subscribers.remove(sub);
                }
            }
        }
    }

    private boolean matches(ClientSubscriber sub, RedisNotificationPayload p) {
        if (p.getRecipientUserId() != null) {
            return p.getRecipientUserId().equals(sub.userId());
        }
        if (sub.role() == Role.ADMIN) {
            return true;
        }
        if (p.getRecipientRole() == Role.STAFF && sub.role() == Role.STAFF) {
            return p.getRecipientStaffType() == null || p.getRecipientStaffType() == sub.staffType();
        }
        return false;
    }
}
