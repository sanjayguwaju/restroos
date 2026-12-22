package com.restroos.repository;

import com.restroos.entity.Reservation;
import com.restroos.enums.ReservationStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.Collection;
import java.util.List;

public interface ReservationRepository extends JpaRepository<Reservation, Long> {
    List<Reservation> findByCustomerIdOrderByReservationDateDesc(Long customerId);
    List<Reservation> findByReservationDateOrderByTimeSlotAsc(LocalDate date);

    // Used to prevent double booking of the same table + date + timeSlot
    boolean existsByTableIdAndReservationDateAndTimeSlotAndStatusIn(
            Long tableId,
            LocalDate reservationDate,
            String timeSlot,
            Collection<ReservationStatus> statuses
    );
}
