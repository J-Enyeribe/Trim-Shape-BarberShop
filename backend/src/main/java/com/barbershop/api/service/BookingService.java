package com.barbershop.api.service;

import com.barbershop.api.entity.Booking;
import java.time.LocalDateTime;
import java.util.List;

public interface BookingService {
    Booking createBooking(Long userId, Long barberId, String serviceName, LocalDateTime appointmentTime);
    List<Booking> getBarberBookings(Long barberId, LocalDateTime start, LocalDateTime end);
    List<Booking> getCustomerBookings(Long userId);
    void cancelBooking(Long bookingId);
    void completeBooking(Long bookingId);
}
