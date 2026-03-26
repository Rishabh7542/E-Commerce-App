package com.spring.ecom_app.model.dto;

public record OrderItemResponse(
    String productName,
    int quantity,
    double totalPrice
) {}
