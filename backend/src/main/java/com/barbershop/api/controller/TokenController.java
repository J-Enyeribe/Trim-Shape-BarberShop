package com.barbershop.api.controller;

import com.barbershop.api.entity.Token;
import com.barbershop.api.service.TokenService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/tokens")
@RequiredArgsConstructor
public class TokenController {

    private final TokenService tokenService;

    @PostMapping("/issue")
    public ResponseEntity<Token> issueToken(@RequestParam Long userId, @RequestParam Long barberId) {
        return ResponseEntity.ok(tokenService.issueToken(userId, barberId));
    }

    @PostMapping("/call-next")
    public ResponseEntity<Token> callNextCustomer(@RequestParam Long barberId) {
        return ResponseEntity.ok(tokenService.callNextCustomer(barberId));
    }

    @GetMapping("/barber/{barberId}")
    public ResponseEntity<List<Token>> getQueueForBarber(@PathVariable Long barberId) {
        return ResponseEntity.ok(tokenService.getQueueForBarber(barberId));
    }

    @GetMapping("/customer/{userId}/{barberId}")
    public ResponseEntity<Token> getCustomerTokenStatus(@PathVariable Long userId, @PathVariable Long barberId) {
        return tokenService.getCustomerTokenStatus(userId, barberId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{tokenId}")
    public ResponseEntity<Void> cancelToken(@PathVariable Long tokenId) {
        tokenService.cancelToken(tokenId);
        return ResponseEntity.noContent().build();
    }
}
