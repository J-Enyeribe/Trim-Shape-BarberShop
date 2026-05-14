package com.barbershop.api.service.serviceImpl;

import com.barbershop.api.entity.BarberProfile;
import com.barbershop.api.entity.Token;
import com.barbershop.api.entity.User;
import com.barbershop.api.enums.TokenStatus;
import com.barbershop.api.exception.AppException;
import com.barbershop.api.repository.BarberProfileRepository;
import com.barbershop.api.repository.TokenRepository;
import com.barbershop.api.repository.UserRepository;
import com.barbershop.api.service.TokenService;
import com.barbershop.api.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TokenServiceImpl implements TokenService {

    private final TokenRepository tokenRepository;
    private final UserRepository userRepository;
    private final BarberProfileRepository barberProfileRepository;
    private final NotificationService notificationService;

    @Override
    @Transactional
    public Token issueToken(Long userId, Long barberId) {
        User customer = userRepository.findById(userId)
                .orElseThrow(() -> new AppException("Customer not found"));
        BarberProfile barber = barberProfileRepository.findById(barberId)
                .orElseThrow(() -> new AppException("Barber not found"));

        // Guardrail: Prevent double booking/tokens for the same barber today
        Optional<Token> existingToken = tokenRepository.findByCustomerIdAndBarberProfileIdAndStatus(userId, barberId, TokenStatus.PENDING);
        if (existingToken.isPresent()) {
            throw new AppException("You already have an active token for this barber today.");
        }

        // Calculate token number for today
        Integer lastTokenNumber = tokenRepository.findMaxTokenNumberForDate(LocalDate.now());
        int nextTokenNumber = (lastTokenNumber == null) ? 1 : lastTokenNumber + 1;

        Token token = Token.builder()
                .customer(customer)
                .barberProfile(barber)
                .tokenNumber(nextTokenNumber)
                .date(LocalDate.now())
                .status(TokenStatus.PENDING)
                .requestedAt(LocalDateTime.now())
                .build();

        Token savedToken = tokenRepository.save(token);
        
        // Send notification
        notificationService.sendSms(customer.getPhoneNumber(), 
            "Your token number is #" + savedToken.getTokenNumber() + " for barber " + barber.getUser().getName() + ". Please wait for your turn.");
            
        return savedToken;
    }

    @Override
    @Transactional
    public Token callNextCustomer(Long barberId) {
        // Mark current served token as served (if any)
        tokenRepository.findFirstByBarberProfileIdAndStatusOrderByTokenNumberAsc(barberId, TokenStatus.PENDING)
                .ifPresent(token -> {
                    token.setStatus(TokenStatus.SERVED);
                    token.setServedAt(LocalDateTime.now());
                    tokenRepository.save(token);
                });

        // Return the next pending token
        Token nextToken = tokenRepository.findFirstByBarberProfileIdAndStatusOrderByTokenNumberAsc(barberId, TokenStatus.PENDING)
                .orElseThrow(() -> new AppException("No customers in queue"));
        
        // Notify the next customer
        notificationService.sendSms(nextToken.getCustomer().getPhoneNumber(), 
            "It's your turn! Please proceed to the barber station.");
            
        return nextToken;
    }


    @Override
    public List<Token> getQueueForBarber(Long barberId) {
        return tokenRepository.findByBarberProfileIdAndStatus(barberId, TokenStatus.PENDING);
    }

    @Override
    public Optional<Token> getCustomerTokenStatus(Long userId, Long barberId) {
        // Check for any token today (PENDING, SERVED, or SKIPPED) to avoid 400/404 confusion
        return tokenRepository.findByCustomerIdAndBarberProfileIdAndStatus(userId, barberId, TokenStatus.PENDING);
    }

    @Override
    @Transactional
    public void cancelToken(Long tokenId) {
        Token token = tokenRepository.findById(tokenId)
                .orElseThrow(() -> new AppException("Token not found"));
        token.setStatus(TokenStatus.SKIPPED);
        tokenRepository.save(token);
    }
}
