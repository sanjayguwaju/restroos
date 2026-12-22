package com.restroos.dto.reservation;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.time.LocalDate;

@Data
public class ReservationRequest {

    @NotNull(message = "Table ID is required")
    private Long tableId;

    @NotNull(message = "Reservation date is required")
    private LocalDate reservationDate;

    @NotBlank(message = "Time slot is required")
    @Size(max = 30)
    private String timeSlot;

    @Min(value = 1, message = "At least 1 guest is required")
    private int guestCount;

    @Size(max = 300)
    private String specialRequest;
}
