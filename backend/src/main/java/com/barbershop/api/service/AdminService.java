package com.barbershop.api.service;

import com.barbershop.api.dto.request.CreateBarberRequest;
import com.barbershop.api.dto.request.CreateCustomerRequest;
import com.barbershop.api.dto.response.BarberDTO;
import com.barbershop.api.dto.response.ClearBookingsResponse;
import com.barbershop.api.dto.response.SeedResponse;
import com.barbershop.api.dto.response.UserDTO;

public interface AdminService {
    ClearBookingsResponse clearAllData();
    void deleteAllBarbers();
    void deleteAllCustomers();
    BarberDTO createBarber(CreateBarberRequest req);
    UserDTO createCustomer(CreateCustomerRequest req);
    SeedResponse seedDatabase();
}
