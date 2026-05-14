package com.barbershop.api.dto.response;

import lombok.Getter;
import lombok.Setter;
import lombok.experimental.SuperBuilder;

@Getter
@Setter
@SuperBuilder
public class BarberDTO extends UserDTO {
    private Long barberProfileId;
    private String shopName;
    private String address;
    private String city;
    private String pinCode;
    private String servicesOffered;
    private Double startingPrice;
    private boolean isBarberProfileUpdated;
}
