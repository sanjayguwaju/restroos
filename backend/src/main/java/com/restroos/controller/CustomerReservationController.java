package com.restroos.controller;

import com.restroos.dto.reservation.ReservationRequest;
import com.restroos.dto.reservation.ReservationResponse;
import com.restroos.service.ReservationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/customer/reservations")
@RequiredArgsConstructor
public class CustomerReservationController {

    private final ReservationService reservationService;

    @PostMapping
    public ResponseEntity<ReservationResponse> bookTable(
            Authentication auth,
            @Valid @RequestBody ReservationRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(reservationService.createReservation(auth.getName(), request));
    }

    @GetMapping
    public ResponseEntity<List<ReservationResponse>> myReservations(Authentication auth) {
        return ResponseEntity.ok(reservationService.getMyReservations(auth.getName()));
    }

    @PatchMapping("/{id}/cancel")
    public ResponseEntity<ReservationResponse> cancel(@PathVariable Long id, Authentication auth) {
        return ResponseEntity.ok(reservationService.cancelMyReservation(id, auth.getName()));
    }

    @PutMapping("/{id}/reschedule")
    public ResponseEntity<ReservationResponse> reschedule(
            @PathVariable Long id,
            Authentication auth,
            @Valid @RequestBody ReservationRequest request
    ) {
        return ResponseEntity.ok(reservationService.rescheduleMyReservation(id, auth.getName(), request));
    }
}
