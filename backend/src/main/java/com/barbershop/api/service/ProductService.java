package com.barbershop.api.service;

import com.barbershop.api.entity.Product;
import java.util.List;

public interface ProductService {
    Product createProduct(Product product);
    Product updateProduct(Long id, Product product);
    void deleteProduct(Long id);
    List<Product> getAllProducts();
    Product getProductById(Long id);
    void updateStock(Long id, Integer quantityChange);
}
