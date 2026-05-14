package com.barbershop.api.repository;

import com.barbershop.api.entity.Token;
import com.barbershop.api.enums.TokenStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface TokenRepository extends JpaRepository<Token, Long> {
    @Query("SELECT MAX(t.tokenNumber) FROM Token t WHERE t.date = :date")
    Integer findMaxTokenNumberForDate(@Param("date") LocalDate date);

    Optional<Token> findFirstByBarberProfileIdAndStatusOrderByTokenNumberAsc(Long barberId, TokenStatus status);

    List<Token> findByBarberProfileIdAndStatus(Long barberId, TokenStatus status);

    Optional<Token> findByCustomerIdAndBarberProfileIdAndStatus(Long customerId, Long barberId, TokenStatus status);

    Optional<Token> findByCustomerIdAndBarberProfileIdAndStatusIn(Long customerId, Long barberId, List<TokenStatus> statuses);
}

