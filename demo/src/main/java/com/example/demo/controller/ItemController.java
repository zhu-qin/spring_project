package com.example.demo.controller;

import com.example.demo.model.Item;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/api/items")
public class ItemController {

    private final List<Item> items = new ArrayList<>(List.of(
            new Item(1L, "Keyboard", 79.99),
            new Item(2L, "Monitor", 249.99)
    ));

    @GetMapping
    public List<Item> getAllItems() {
        return items;
    }

    @PostMapping
    public Item createItem(@RequestBody Item newItem) {
        items.add(newItem);
        return newItem;
    }
}