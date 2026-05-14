package com.barbershop.api.config;

import com.barbershop.api.service.AdminService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
@Slf4j
@RequiredArgsConstructor
public class DatabaseSeeder {

    private final AdminService adminService;

    @Bean
    public CommandLineRunner seed() {
        return args -> {
            try {
                log.info("Seeding database with Sarah and John Doe...");
                var response = adminService.seedDatabase();
                log.info("Database seeded successfully: {}", response.getMessage());
            } catch (Exception e) {
                log.error("Failed to seed database", e);
            }
        };
    }
}
