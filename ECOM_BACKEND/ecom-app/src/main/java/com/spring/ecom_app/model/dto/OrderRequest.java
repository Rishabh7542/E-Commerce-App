package com.spring.ecom_app.model.dto;
import java.util.*;

public record OrderRequest(
    String customerName,
    String email,
    List<OrderItemRequest> items
) {}
