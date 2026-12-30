package com.example.orderservice.controller;

import com.example.orderservice.model.ItemDto;
import com.example.orderservice.model.Order;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final RestClient restClient;
    private final List<Order> orders = new ArrayList<>();

    public OrderController(RestClient.Builder builder,
            @Value("${item.service.url}") String itemServiceUrl) {
			this.restClient = builder.baseUrl(itemServiceUrl).build();
			}

    @GetMapping
    public List<Order> getAllOrders() {
        return orders;
    }

    @GetMapping("/place/{itemId}")
    public Order placeOrder(@PathVariable Long itemId,
                            @RequestParam(defaultValue = "1") int quantity) {
        ItemDto[] items = restClient.get()
                .uri("/api/items")
                .retrieve()
                .body(ItemDto[].class);

        ItemDto matchedItem = Arrays.stream(items != null ? items : new ItemDto[0])
                .filter(item -> item.id().equals(itemId))
                .findFirst()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Item not found"));

        Order newOrder = new Order(
                (long) (orders.size() + 1),
                matchedItem.id(),
                matchedItem.name(),
                quantity,
                matchedItem.price() * quantity
        );
        orders.add(newOrder);
        return newOrder;
    }
}