package com.example.orderservice.model;

public record Order(Long orderId, Long itemId, String itemName, int quantity, double totalPrice) {
}