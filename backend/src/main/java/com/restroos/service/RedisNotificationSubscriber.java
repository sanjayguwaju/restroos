package com.restroos.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.restroos.dto.notification.RedisNotificationPayload;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.connection.Message;
import org.springframework.data.redis.connection.MessageListener;
import org.springframework.stereotype.Component;

import java.nio.charset.StandardCharsets;

/**
 * Receives notification events published to the Redis Pub/Sub channel.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class RedisNotificationSubscriber implements MessageListener {

    private final ObjectMapper objectMapper;
    private final NotificationSseService sseService;

    @Override
    public void onMessage(Message message, byte[] pattern) {
        try {
            String json = new String(message.getBody(), StandardCharsets.UTF_8);
            RedisNotificationPayload payload = objectMapper.readValue(json, RedisNotificationPayload.class);
            log.info("Redis Pub/Sub received -> [{}] {}", payload.getTitle(), payload.getMessage());
            sseService.dispatch(payload);
        } catch (Exception ex) {
            log.warn("Failed to process Redis notification message: {}", ex.getMessage());
        }
    }
}
