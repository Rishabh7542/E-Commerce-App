package com.spring.ecom_app.service;

import java.time.LocalDate;
import java.util.*;
import com.spring.ecom_app.repo.ProductRepo;
import com.spring.ecom_app.repo.OrderRepo;
import com.spring.ecom_app.model.Order;
import com.spring.ecom_app.model.OrderItem;
import com.spring.ecom_app.model.Product;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.spring.ecom_app.model.dto.OrderItemResponse;
import com.spring.ecom_app.model.dto.OrderItemRequest;
import com.spring.ecom_app.model.dto.OrderRequest;
import com.spring.ecom_app.model.dto.OrderResponse;

@Service
public class OrderService {

    @Autowired
    private OrderRepo orderRepo;

    @Autowired
    private ProductRepo productRepo;
    
    public OrderResponse placeOrder(OrderRequest request){
        //create Order object and convert values of orderRequest to Order
        Order order = new Order();

        // we want unique id...so we will use UUID to generate 8 character id
        String orderId = "ORD" +  UUID.randomUUID().toString().substring(0,8).toUpperCase();       
        order.setOrderId(orderId);
        order.setCustomerName(request.customerName());
        order.setEmail(request.email());
        order.setStatus("PLACED");
        order.setOrderDate(LocalDate.now());

        List<OrderItem> orderItems = new ArrayList<>();

        for(OrderItemRequest itemReq : request.items()){
            // checking whether the product exist or not
            Product product = productRepo.findById((itemReq.productId()))
                                         .orElseThrow(() -> new RuntimeException("Product not found"));
            
            // reducing the stock quantity
            product.setStockQuantity(product.getStockQuantity() - itemReq.quantity());
            
            // save details in the table
            productRepo.save(product);

            // creating orderItem object using builder pattern
            OrderItem orderItem = OrderItem.builder()
                                .product(product)
                                .quantity(itemReq.quantity())
                                .totalPrice(product.getPrice() * itemReq.quantity())
                                .order(order)
                                .build();

            orderItems.add(orderItem);   // create the list of orderItem
        }

        order.setOrderItems(orderItems);
        Order savedOrder = orderRepo.save(order);

        List<OrderItemResponse> itemResponses = new ArrayList<>();
        for(OrderItem item : order.getOrderItems()){
            OrderItemResponse orderItemResponse = new OrderItemResponse(
                item.getProduct().getName(),
                item.getQuantity(),
                item.getTotalPrice()
            );

            itemResponses.add(orderItemResponse);
        }

        OrderResponse orderResponse = new OrderResponse(
                        savedOrder.getOrderId(), 
                        savedOrder.getCustomerName(),
                        savedOrder.getEmail(),
                        savedOrder.getStatus(),
                        savedOrder.getOrderDate(),
                        itemResponses);

        return orderResponse;
    }

    public List<OrderResponse> getAllOrderResponses(){
        List<Order> orders = orderRepo.findAll();  // get all the orders

        List<OrderResponse> orderResponses = new ArrayList<>(); //empty list of order responses

        // iterating in the orders list and updating orderResponse
        for(Order order : orders){
            List<OrderItemResponse> itemResponses = new ArrayList<>();

            for(OrderItem item : order.getOrderItems()){
                OrderItemResponse orderItemResponse = new OrderItemResponse(
                    item.getProduct().getName(),
                    item.getQuantity(),
                    item.getTotalPrice()
                );

                itemResponses.add(orderItemResponse);
            }

            OrderResponse orderResponse = new OrderResponse(
                        order.getOrderId(), 
                        order.getCustomerName(),
                        order.getEmail(),
                        order.getStatus(),
                        order.getOrderDate(),
                        itemResponses
            );

            orderResponses.add(orderResponse);
        }

        return orderResponses;
    }
}
