package com.barbershop.api.service;

import com.barbershop.api.dto.response.BarberDTO;
import java.util.List;

public interface BarberService {
    List<BarberDTO> getAllBarbers();
    BarberDTO getBarberById(Long id);
}
