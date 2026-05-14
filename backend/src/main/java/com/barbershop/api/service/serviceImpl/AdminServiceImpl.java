package com.barbershop.api.service.serviceImpl;

import com.barbershop.api.dto.request.CreateBarberRequest;
import com.barbershop.api.dto.request.CreateCustomerRequest;
import com.barbershop.api.dto.response.BarberDTO;
import com.barbershop.api.dto.response.ClearBookingsResponse;
import com.barbershop.api.dto.response.SeedResponse;
import com.barbershop.api.dto.response.UserDTO;
import com.barbershop.api.entity.BarberProfile;
import com.barbershop.api.entity.User;
import com.barbershop.api.enums.Role;
import com.barbershop.api.repository.BarberProfileRepository;
import com.barbershop.api.repository.BookingRepository;
import com.barbershop.api.repository.TokenRepository;
import com.barbershop.api.repository.UserRepository;
import com.barbershop.api.service.AdminService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AdminServiceImpl implements AdminService {

    private final BookingRepository bookingRepository;
    private final TokenRepository tokenRepository;
    private final UserRepository userRepository;
    private final BarberProfileRepository barberProfileRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public ClearBookingsResponse clearAllData() {
        long bookingsDeleted = bookingRepository.count();
        bookingRepository.deleteAll();
        
        long tokensDeleted = tokenRepository.count();
        tokenRepository.deleteAll();

        return ClearBookingsResponse.builder()
                .message("All historic bookings and tokens have been cleared successfully")
                .deletedBookings(bookingsDeleted)
                .deletedTokens(tokensDeleted)
                .build();
    }

    @Override
    @Transactional
    public void deleteAllBarbers() {
        barberProfileRepository.deleteAll();
        List<User> barbers = userRepository.findAll().stream()
                .filter(u -> u.getRole() == Role.BARBER)
                .collect(Collectors.toList());
        userRepository.deleteAll(barbers);
    }

    @Override
    @Transactional
    public void deleteAllCustomers() {
        List<User> customers = userRepository.findAll().stream()
                .filter(u -> u.getRole() == Role.CUSTOMER)
                .collect(Collectors.toList());
        userRepository.deleteAll(customers);
    }

    @Override
    @Transactional
    public BarberDTO createBarber(CreateBarberRequest req) {
        User user = User.builder()
                .name(req.getName())
                .email(req.getEmail())
                .phoneNumber(req.getPhoneNumber())
                .password(passwordEncoder.encode("Password123!"))
                .role(Role.BARBER)
                .isBarberProfileUpdated(true)
                .build();
        user = userRepository.save(user);

        BarberProfile profile = BarberProfile.builder()
                .user(user)
                .shopName(req.getShopName())
                .address(req.getAddress())
                .city(req.getCity())
                .pinCode(req.getPinCode())
                .servicesOffered(req.getServicesOffered())
                .startingPrice(req.getStartingPrice())
                .build();
        profile = barberProfileRepository.save(profile);

        return mapToDTO(profile);
    }

    @Override
    @Transactional
    public UserDTO createCustomer(CreateCustomerRequest req) {
        User user = User.builder()
                .name(req.getName())
                .email(req.getEmail())
                .phoneNumber(req.getPhoneNumber())
                .password(passwordEncoder.encode("Password123!"))
                .role(Role.CUSTOMER)
                .build();
        user = userRepository.save(user);

        return UserDTO.builder()
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .phoneNumber(user.getPhoneNumber())
                .role(user.getRole())
                .build();
    }

    @Override
    @Transactional
    public SeedResponse seedDatabase() {
        clearAllData();
        deleteAllBarbers();
        deleteAllCustomers();

        String barberEmail = "sarah@trimandshape.com";
        BarberDTO barber;
        if (userRepository.existsByEmail(barberEmail)) {
            var user = userRepository.findByEmail(barberEmail).orElseThrow();
            user.setPassword(passwordEncoder.encode("Password123!"));
            userRepository.save(user);
            var profile = barberProfileRepository.findByUserId(user.getId());
            if (profile == null) {
                throw new RuntimeException("Barber profile not found for user " + barberEmail);
            }
            barber = mapToDTO(profile);
        } else {
            CreateBarberRequest barberReq = CreateBarberRequest.builder()
                    .name("Sarah")
                    .email(barberEmail)
                    .phoneNumber("1234567890")
                    .shopName("Sarah's Studio")
                    .address("123 Main St")
                    .city("New York")
                    .pinCode("10001")
                    .servicesOffered("Haircut, Beard Trim")
                    .startingPrice(25.0)
                    .build();
            barber = createBarber(barberReq);
        }

        String customerEmail = "john@example.com";
        UserDTO customer;
        if (userRepository.existsByEmail(customerEmail)) {
            var user = userRepository.findByEmail(customerEmail).orElseThrow();
            user.setPassword(passwordEncoder.encode("Password123!"));
            userRepository.save(user);
            customer = UserDTO.builder()
                    .id(user.getId())
                    .name(user.getName())
                    .email(user.getEmail())
                    .phoneNumber(user.getPhoneNumber())
                    .role(user.getRole())
                    .build();
        } else {
            CreateCustomerRequest customerReq = CreateCustomerRequest.builder()
                    .name("John Doe")
                    .email(customerEmail)
                    .phoneNumber("0987654321")
                    .build();
            customer = createCustomer(customerReq);
        }

        return SeedResponse.builder()
                .message("Database seeded with Sarah (Barber) and John Doe (Customer)")
                .createdBarberId(barber.getBarberProfileId())
                .createdCustomerId(customer.getId())
                .build();
    }

    private BarberDTO mapToDTO(BarberProfile profile) {
        User user = profile.getUser();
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
