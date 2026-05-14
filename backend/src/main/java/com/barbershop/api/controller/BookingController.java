package com.barbershop.api.controller;

import com.barbershop.api.entity.Booking;
import com.barbershop.api.service.BookingService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/v1/bookings")
@RequiredArgsConstructor
public class BookingController {

    private final BookingService bookingService;

    @PostMapping("/create")
    public ResponseEntity<Booking> createBooking(
            @RequestParam Long userId,
            @RequestParam Long barberId,
            @RequestParam String serviceName,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime appointmentTime) {
        return ResponseEntity.ok(bookingService.createBooking(userId, barberId, serviceName, appointmentTime));
    }

    @GetMapping("/barber/{barberId}")
    public ResponseEntity<List<Booking>> getBarberBookings(
            @PathVariable Long barberId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime start,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime end) {
        return ResponseEntity.ok(bookingService.getBarberBookings(barberId, start, end));
    }

    @GetMapping("/customer/{userId}")
    public ResponseEntity<List<Booking>> getCustomerBookings(@PathVariable Long userId) {
        return ResponseEntity.ok(bookingService.getCustomerBookings(userId));
    }

    @DeleteMapping("/{bookingId}/cancel")
    public ResponseEntity<Void> cancelBooking(@PathVariable Long bookingId) {
        bookingService.cancelBooking(bookingId);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{bookingId}/complete")
    public ResponseEntity<Void> completeBooking(@PathVariable Long bookingId) {
        bookingService.completeBooking(bookingId);
        return ResponseEntity.ok().build();
    }
}
