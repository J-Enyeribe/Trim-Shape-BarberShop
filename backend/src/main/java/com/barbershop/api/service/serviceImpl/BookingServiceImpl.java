package com.barbershop.api.service.serviceImpl;

import com.barbershop.api.entity.Booking;
import com.barbershop.api.entity.BarberProfile;
import com.barbershop.api.entity.User;
import com.barbershop.api.enums.BookingStatus;
import com.barbershop.api.exception.AppException;
import com.barbershop.api.repository.BookingRepository;
import com.barbershop.api.repository.BarberProfileRepository;
import com.barbershop.api.repository.UserRepository;
import com.barbershop.api.service.BookingService;
import com.barbershop.api.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class BookingServiceImpl implements BookingService {

    private final BookingRepository bookingRepository;
    private final UserRepository userRepository;
    private final BarberProfileRepository barberProfileRepository;
    private final NotificationService notificationService;

    @Override
    @Transactional
    public Booking createBooking(Long userId, Long barberId, String serviceName, LocalDateTime appointmentTime) {
        User customer = userRepository.findById(userId)
                .orElseThrow(() -> new AppException("Customer not found"));
        BarberProfile barber = barberProfileRepository.findById(barberId)
                .orElseThrow(() -> new AppException("Barber not found"));

        // Prevent double-booking: check if barber has a booking at the exact same time
        bookingRepository.findByBarberProfileIdAndAppointmentTime(barberId, appointmentTime)
                .filter(b -> b.getStatus() == BookingStatus.CONFIRMED)
                .ifPresent(b -> {
                    throw new AppException("Barber is already booked for this time slot");
                });

        Booking booking = Booking.builder()
                .customer(customer)
                .barberProfile(barber)
                .serviceName(serviceName)
                .appointmentTime(appointmentTime)
                .status(BookingStatus.CONFIRMED)
                .createdAt(LocalDateTime.now())
                .build();

        Booking savedBooking = bookingRepository.save(booking);
        
        // Send notification
        notificationService.sendSms(customer.getPhoneNumber(), 
            "Booking confirmed! Your appointment for " + serviceName + " is scheduled for " + appointmentTime + " with " + barber.getUser().getName() + ".");
            
        return savedBooking;
    }


    @Override
    public List<Booking> getBarberBookings(Long barberId, LocalDateTime start, LocalDateTime end) {
        return bookingRepository.findByBarberProfileIdAndAppointmentTimeBetween(barberId, start, end);
    }

    @Override
    public List<Booking> getCustomerBookings(Long userId) {
        return bookingRepository.findByCustomerId(userId);
    }

    @Override
    @Transactional
    public void cancelBooking(Long bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new AppException("Booking not found"));
        booking.setStatus(BookingStatus.CANCELLED);
        bookingRepository.save(booking);
    }

    @Override
    @Transactional
    public void completeBooking(Long bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new AppException("Booking not found"));
        booking.setStatus(BookingStatus.COMPLETED);
        bookingRepository.save(booking);
    }
}
