package com.restroos.controller;

import com.restroos.dto.menu.CategoryResponse;
import com.restroos.dto.menu.MenuItemResponse;
import com.restroos.service.MenuCategoryService;
import com.restroos.service.MenuItemService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/menu")
@RequiredArgsConstructor
public class PublicMenuController {

    private final MenuCategoryService categoryService;
    private final MenuItemService menuItemService;

    @GetMapping("/categories")
    public ResponseEntity<List<CategoryResponse>> getCategories() {
        return ResponseEntity.ok(categoryService.getPublicCategories());
    }

    @GetMapping("/items")
    public ResponseEntity<List<MenuItemResponse>> getItems(
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Boolean vegetarian,
            @RequestParam(required = false) String sort
    ) {
        return ResponseEntity.ok(menuItemService.searchItems(categoryId, search, vegetarian, true, sort));
    }

    @GetMapping("/items/{id}")
    public ResponseEntity<MenuItemResponse> getItem(@PathVariable Long id) {
        return ResponseEntity.ok(menuItemService.getById(id));
    }
}
