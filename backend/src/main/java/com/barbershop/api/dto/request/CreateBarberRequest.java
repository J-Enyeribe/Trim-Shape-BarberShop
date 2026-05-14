package com.barbershop.api.dto.request;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateBarberRequest {
    private String name;
    private String email;
    private String phoneNumber;
    private String shopName;
    private String address;
    private String city;
    private String pinCode;
    private String servicesOffered;
    private Double startingPrice;
}
