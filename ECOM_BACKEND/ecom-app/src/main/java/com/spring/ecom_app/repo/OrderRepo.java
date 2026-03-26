package com.spring.ecom_app.repo;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.spring.ecom_app.model.Order;

@Repository
public interface OrderRepo extends JpaRepository<Order,Long>{
    Optional<Order> findByOrderId(String orderId);
}
