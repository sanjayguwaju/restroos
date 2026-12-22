package com.restroos.service;

import com.restroos.dto.reservation.ReservationRequest;
import com.restroos.dto.reservation.ReservationResponse;
import com.restroos.entity.DiningTable;
import com.restroos.entity.Reservation;
import com.restroos.entity.User;
import com.restroos.enums.ReservationStatus;
import com.restroos.enums.Role;
import com.restroos.enums.TableStatus;
import com.restroos.exception.BadRequestException;
import com.restroos.exception.ConflictException;
import com.restroos.exception.ResourceNotFoundException;
import com.restroos.repository.DiningTableRepository;
import com.restroos.repository.ReservationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ReservationService {

    private final ReservationRepository reservationRepository;
    private final DiningTableRepository tableRepository;
    private final UserService userService;
    private final NotificationService notificationService;

    @Transactional
    public ReservationResponse createReservation(String customerEmail, ReservationRequest request) {
        User customer = userService.getByEmailOrThrow(customerEmail);
        DiningTable table = tableRepository.findById(request.getTableId())
                .orElseThrow(() -> new ResourceNotFoundException("Dining table not found"));

        validateBookingRules(table, request);

        Reservation reservation = Reservation.builder()
                .customer(customer)
                .table(table)
                .reservationDate(request.getReservationDate())
                .timeSlot(request.getTimeSlot().trim())
                .guestCount(request.getGuestCount())
                .specialRequest(request.getSpecialRequest())
                .status(ReservationStatus.PENDING)
                .build();

        return toResponse(reservationRepository.save(reservation));
    }

    @Transactional(readOnly = true)
    public List<ReservationResponse> getMyReservations(String customerEmail) {
        User customer = userService.getByEmailOrThrow(customerEmail);
        return reservationRepository.findByCustomerIdOrderByReservationDateDesc(customer.getId())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ReservationResponse> getAllReservations() {
        return reservationRepository.findAll(Sort.by("reservationDate").descending())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public ReservationResponse cancelMyReservation(Long id, String customerEmail) {
        User currentUser = userService.getByEmailOrThrow(customerEmail);
        Reservation res = reservationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Reservation not found"));

        if (!res.getCustomer().getId().equals(currentUser.getId()) && currentUser.getRole() != Role.ADMIN) {
            throw new AccessDeniedException("You can only cancel your own reservations");
        }
        if (res.getStatus() == ReservationStatus.CANCELLED || res.getStatus() == ReservationStatus.COMPLETED) {
            throw new BadRequestException("Cannot cancel a " + res.getStatus() + " reservation");
        }

        res.setStatus(ReservationStatus.CANCELLED);
        if (res.getTable().getStatus() == TableStatus.RESERVED) {
            res.getTable().setStatus(TableStatus.AVAILABLE);
            tableRepository.save(res.getTable());
        }
        Reservation saved = reservationRepository.save(res);
        notificationService.notifyUser(
                saved.getCustomer(),
                "Reservation " + saved.getStatus(),
                "Your reservation for Table " + saved.getTable().getTableNumber()
                        + " on " + saved.getReservationDate() + " (" + saved.getTimeSlot() + ") is " + saved.getStatus() + "."
        );
        return toResponse(saved);
    }

    @Transactional
    public ReservationResponse rescheduleMyReservation(Long id, String customerEmail, ReservationRequest request) {
        User currentUser = userService.getByEmailOrThrow(customerEmail);
        Reservation res = reservationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Reservation not found"));

        if (!res.getCustomer().getId().equals(currentUser.getId()) && currentUser.getRole() != Role.ADMIN) {
            throw new AccessDeniedException("You can only reschedule your own reservations");
        }
        if (res.getStatus() != ReservationStatus.PENDING && res.getStatus() != ReservationStatus.CONFIRMED) {
            throw new BadRequestException("Only PENDING or CONFIRMED reservations can be rescheduled");
        }

        DiningTable table = tableRepository.findById(request.getTableId())
                .orElseThrow(() -> new ResourceNotFoundException("Dining table not found"));

        validateBookingRules(table, request);

        res.setTable(table);
        res.setReservationDate(request.getReservationDate());
        res.setTimeSlot(request.getTimeSlot().trim());
        res.setGuestCount(request.getGuestCount());
        res.setSpecialRequest(request.getSpecialRequest());
        res.setStatus(ReservationStatus.PENDING);

        Reservation saved = reservationRepository.save(res);
        notificationService.notifyUser(
                saved.getCustomer(),
                "Reservation " + saved.getStatus(),
                "Your reservation for Table " + saved.getTable().getTableNumber()
                        + " on " + saved.getReservationDate() + " (" + saved.getTimeSlot() + ") is " + saved.getStatus() + "."
        );
        return toResponse(saved);
    }

    @Transactional
    public ReservationResponse updateStatusByStaff(Long id, ReservationStatus newStatus) {
        Reservation res = reservationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Reservation not found"));
        res.setStatus(newStatus);

        if (newStatus == ReservationStatus.CONFIRMED) {
            res.getTable().setStatus(TableStatus.RESERVED);
            tableRepository.save(res.getTable());
        } else if (newStatus == ReservationStatus.REJECTED || newStatus == ReservationStatus.COMPLETED) {
            if (res.getTable().getStatus() == TableStatus.RESERVED) {
                res.getTable().setStatus(TableStatus.AVAILABLE);
                tableRepository.save(res.getTable());
            }
        }
        Reservation saved = reservationRepository.save(res);
        notificationService.notifyUser(
                saved.getCustomer(),
                "Reservation " + saved.getStatus(),
                "Your reservation for Table " + saved.getTable().getTableNumber()
                        + " on " + saved.getReservationDate() + " (" + saved.getTimeSlot() + ") is " + saved.getStatus() + "."
        );
        return toResponse(saved);
    }

    private void validateBookingRules(DiningTable table, ReservationRequest request) {
        if (request.getReservationDate().isBefore(LocalDate.now())) {
            throw new BadRequestException("Reservation date cannot be in the past");
        }
        if (request.getGuestCount() > table.getCapacity()) {
            throw new BadRequestException(
                    "Guest count (" + request.getGuestCount() + ") exceeds table capacity (" + table.getCapacity() + ")"
            );
        }
        boolean alreadyBooked = reservationRepository.existsByTableIdAndReservationDateAndTimeSlotAndStatusIn(
                table.getId(),
                request.getReservationDate(),
                request.getTimeSlot().trim(),
                List.of(ReservationStatus.PENDING, ReservationStatus.CONFIRMED)
        );
        if (alreadyBooked) {
            throw new ConflictException("Table " + table.getTableNumber() + " is already booked for this date and time slot");
        }
    }

    private ReservationResponse toResponse(Reservation r) {
        return ReservationResponse.builder()
                .id(r.getId())
                .customerId(r.getCustomer().getId())
                .customerName(r.getCustomer().getFullName())
                .customerEmail(r.getCustomer().getEmail())
                .tableId(r.getTable().getId())
                .tableNumber(r.getTable().getTableNumber())
                .tableCapacity(r.getTable().getCapacity())
                .reservationDate(r.getReservationDate())
                .timeSlot(r.getTimeSlot())
                .guestCount(r.getGuestCount())
                .specialRequest(r.getSpecialRequest())
                .status(r.getStatus())
                .createdAt(r.getCreatedAt())
                .build();
    }
}
