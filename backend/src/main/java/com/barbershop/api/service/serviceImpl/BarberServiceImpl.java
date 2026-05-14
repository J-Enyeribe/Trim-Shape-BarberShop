package com.barbershop.api.service.serviceImpl;

import com.barbershop.api.dto.response.BarberDTO;
import com.barbershop.api.entity.BarberProfile;
import com.barbershop.api.entity.User;
import com.barbershop.api.exception.AppException;
import com.barbershop.api.repository.BarberProfileRepository;
import com.barbershop.api.service.BarberService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class BarberServiceImpl implements BarberService {

    private final BarberProfileRepository barberProfileRepository;

    @Override
    public List<BarberDTO> getAllBarbers() {
        return barberProfileRepository.findAll().stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public BarberDTO getBarberById(Long id) {
        BarberProfile barberProfile = barberProfileRepository.findById(id)
                .orElseThrow(() -> new AppException("Barber not found"));
        return mapToDTO(barberProfile);
    }

    private BarberDTO mapToDTO(BarberProfile profile) {
        User user = profile.getUser();
        if (user == null) {
            return BarberDTO.builder()
                    .barberProfileId(profile.getId())
                    .shopName(profile.getShopName())
                    .address(profile.getAddress())
                    .city(profile.getCity())
                    .pinCode(profile.getPinCode())
                    .servicesOffered(profile.getServicesOffered())
                    .startingPrice(profile.getStartingPrice())
                    .isBarberProfileUpdated(false)
                    .name("Unknown Barber")
                    .build();
        }

        return BarberDTO.builder()
                .barberProfileId(profile.getId())
                .shopName(profile.getShopName())
                .address(profile.getAddress())
                .city(profile.getCity())
                .pinCode(profile.getPinCode())
                .servicesOffered(profile.getServicesOffered())
                .startingPrice(profile.getStartingPrice())
                .isBarberProfileUpdated(user.isBarberProfileUpdated())
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .phoneNumber(user.getPhoneNumber())
                .role(user.getRole())
                .build();
    }
}
