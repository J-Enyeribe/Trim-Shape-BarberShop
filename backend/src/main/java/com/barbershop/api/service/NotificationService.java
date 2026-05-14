package com.barbershop.api.service;

public interface NotificationService {
    void sendSms(String phoneNumber, String message);
}
