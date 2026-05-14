package com.barbershop.api.controller;

import com.barbershop.api.dto.request.CreateBarberRequest;
import com.barbershop.api.dto.request.CreateCustomerRequest;
import com.barbershop.api.dto.response.BarberDTO;
import com.barbershop.api.dto.response.ClearBookingsResponse;
import com.barbershop.api.dto.response.SeedResponse;
import com.barbershop.api.dto.response.UserDTO;
import com.barbershop.api.service.AdminService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/admin")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;

    @PostMapping("/clear-bookings")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ClearBookingsResponse> clearBookings() {
        return ResponseEntity.ok(adminService.clearAllData());
    }

    @PostMapping("/delete-barbers")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteBarbers() {
        adminService.deleteAllBarbers();
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/delete-customers")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteCustomers() {
        adminService.deleteAllCustomers();
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/create-barber")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<BarberDTO> createBarber(@RequestBody CreateBarberRequest req) {
        return ResponseEntity.ok(adminService.createBarber(req));
    }

    @PostMapping("/create-customer")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<UserDTO> createCustomer(@RequestBody CreateCustomerRequest req) {
        return ResponseEntity.ok(adminService.createCustomer(req));
    }

    @PostMapping("/seed")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<SeedResponse> seed() {
        return ResponseEntity.ok(adminService.seedDatabase());
    }
}

