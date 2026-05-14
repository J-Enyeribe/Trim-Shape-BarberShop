package com.barbershop.api.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "t_product")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;

    private String description;

    private Double price;

    private Integer stockQuantity;

    private String location; // e.g., "Shelf A"

    private Integer lowStockThreshold;
}
