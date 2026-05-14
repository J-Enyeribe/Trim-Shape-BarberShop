package com.barbershop.api.service;

import com.barbershop.api.dto.response.ApiResponse;
import com.barbershop.api.entity.Token;
import java.util.List;
import java.util.Optional;

public interface TokenService {
    Token issueToken(Long userId, Long barberId);
    Token callNextCustomer(Long barberId);
    List<Token> getQueueForBarber(Long barberId);
    Optional<Token> getCustomerTokenStatus(Long userId, Long barberId);
    void cancelToken(Long tokenId);
}
