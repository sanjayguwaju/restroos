package com.restroos.dto.reservation;

import com.restroos.enums.ReservationStatus;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@Builder
public class ReservationResponse {
    private Long id;
    private Long customerId;
    private String customerName;
    private String customerEmail;
    private Long tableId;
    private String tableNumber;
    private int tableCapacity;
    private LocalDate reservationDate;
    private String timeSlot;
    private int guestCount;
    private String specialRequest;
    private ReservationStatus status;
    private LocalDateTime createdAt;
}
