package com.restroos.service;

import com.restroos.dto.menu.MenuItemRequest;
import com.restroos.dto.menu.MenuItemResponse;
import com.restroos.entity.MenuCategory;
import com.restroos.entity.MenuItem;
import com.restroos.exception.ResourceNotFoundException;
import com.restroos.repository.MenuCategoryRepository;
import com.restroos.repository.MenuItemRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.Comparator;
import java.util.List;

@Service
@RequiredArgsConstructor
public class MenuItemService {

    private final MenuItemRepository menuItemRepository;
    private final MenuCategoryRepository categoryRepository;
    private final FileStorageService fileStorageService;

    @Transactional(readOnly = true)
    public List<MenuItemResponse> searchItems(Long categoryId, String search, Boolean vegetarian, boolean availableOnly, String sort) {
        List<MenuItem> items = menuItemRepository.findAll();

        Comparator<MenuItem> comparator = switch (sort != null ? sort : "") {
            case "price_asc" -> Comparator.comparing(MenuItem::getPrice);
            case "price_desc" -> Comparator.comparing(MenuItem::getPrice).reversed();
            default -> Comparator.comparing(MenuItem::getName, String.CASE_INSENSITIVE_ORDER);
        };

        return items.stream()
                .filter(i -> !availableOnly || i.isAvailable())
                .filter(i -> categoryId == null || i.getCategory().getId().equals(categoryId))
                .filter(i -> vegetarian == null || i.isVegetarian() == vegetarian)
                .filter(i -> search == null || search.isBlank()
                        || i.getName().toLowerCase().contains(search.trim().toLowerCase()))
                .sorted(comparator)
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public MenuItemResponse getById(Long id) {
        MenuItem item = menuItemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Menu item not found"));
        return toResponse(item);
    }

    @Transactional
    public MenuItemResponse create(MenuItemRequest request) {
        MenuCategory category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));

        MenuItem item = MenuItem.builder()
                .name(request.getName().trim())
                .description(request.getDescription())
                .price(request.getPrice())
                .imageUrl(request.getImageUrl())
                .vegetarian(request.isVegetarian())
                .prepTimeMinutes(request.getPrepTimeMinutes() != null ? request.getPrepTimeMinutes() : 15)
                .available(request.isAvailable())
                .category(category)
                .build();
        return toResponse(menuItemRepository.save(item));
    }

    @Transactional
    public MenuItemResponse update(Long id, MenuItemRequest request) {
        MenuItem item = menuItemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Menu item not found"));
        MenuCategory category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));

        item.setName(request.getName().trim());
        item.setDescription(request.getDescription());
        item.setPrice(request.getPrice());
        if (request.getImageUrl() != null) {
            item.setImageUrl(request.getImageUrl());
        }
        item.setVegetarian(request.isVegetarian());
        if (request.getPrepTimeMinutes() != null) {
            item.setPrepTimeMinutes(request.getPrepTimeMinutes());
        }
        item.setAvailable(request.isAvailable());
        item.setCategory(category);

        return toResponse(menuItemRepository.save(item));
    }

    @Transactional
    public MenuItemResponse toggleAvailability(Long id) {
        MenuItem item = menuItemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Menu item not found"));
        item.setAvailable(!item.isAvailable());
        return toResponse(menuItemRepository.save(item));
    }

    @Transactional
    public MenuItemResponse uploadPhoto(Long id, MultipartFile file) {
        MenuItem item = menuItemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Menu item not found"));
        String path = fileStorageService.storeImage(file);
        item.setImageUrl(path);
        return toResponse(menuItemRepository.save(item));
    }

    @Transactional
    public void delete(Long id) {
        if (!menuItemRepository.existsById(id)) {
            throw new ResourceNotFoundException("Menu item not found");
        }
        menuItemRepository.deleteById(id);
    }

    private MenuItemResponse toResponse(MenuItem m) {
        return MenuItemResponse.builder()
                .id(m.getId())
                .name(m.getName())
                .description(m.getDescription())
                .price(m.getPrice())
                .imageUrl(m.getImageUrl())
                .vegetarian(m.isVegetarian())
                .prepTimeMinutes(m.getPrepTimeMinutes())
                .available(m.isAvailable())
                .categoryId(m.getCategory().getId())
                .categoryName(m.getCategory().getName())
                .build();
    }
}
