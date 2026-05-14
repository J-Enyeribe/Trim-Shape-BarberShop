package com.barbershop.api.service.serviceImpl;

import com.barbershop.api.service.NotificationService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Slf4j
@Service
public class NotificationServiceImpl implements NotificationService {

    @Override
    public void sendSms(String phoneNumber, String message) {
        // Mock implementation: log to console instead of sending actual SMS
        log.info("[MOCK SMS] To: {} | Message: {}", phoneNumber, message);
    }
}
