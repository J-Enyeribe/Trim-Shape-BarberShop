package com.barbershop.api.dto.response;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class SeedResponse {
    private String message;
    private Long createdBarberId;
    private Long createdCustomerId;
}
