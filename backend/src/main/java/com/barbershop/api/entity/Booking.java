package com.barbershop.api.entity;

import jakarta.persistence.*;
import lombok.*;
import com.barbershop.api.enums.BookingStatus;

import java.time.LocalDateTime;

@Entity
@Table(name = "t_booking")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Booking {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String serviceName;

    private LocalDateTime appointmentTime;

    @Enumerated(EnumType.STRING)
    private BookingStatus status;

    @ManyToOne
    private User customer;

    @ManyToOne
    private BarberProfile barberProfile;

    private LocalDateTime createdAt;
}
