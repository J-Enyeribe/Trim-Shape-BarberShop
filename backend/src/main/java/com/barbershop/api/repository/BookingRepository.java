package com.barbershop.api.repository;

import com.barbershop.api.entity.Booking;
import com.barbershop.api.enums.BookingStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface BookingRepository extends JpaRepository<Booking, Long> {
    List<Booking> findByBarberProfileIdAndAppointmentTimeBetween(Long barberId, LocalDateTime start, LocalDateTime end);
    Optional<Booking> findByBarberProfileIdAndAppointmentTime(Long barberId, LocalDateTime appointmentTime);
    List<Booking> findByCustomerId(Long customerId);
}
