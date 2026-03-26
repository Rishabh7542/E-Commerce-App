package com.spring.ecom_app.model.dto;
import java.util.*;
import java.time.LocalDate;

public record OrderResponse(
    String orderId,
    String customerName,
    String email,
    String status,
    LocalDate orderDate,
    List<OrderItemResponse> items
) {}
