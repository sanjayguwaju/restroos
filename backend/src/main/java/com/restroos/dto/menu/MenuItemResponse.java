package com.restroos.dto.menu;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;

@Getter
@Builder
public class MenuItemResponse {
    private Long id;
    private String name;
    private String description;
    private BigDecimal price;
    private String imageUrl;
    private boolean vegetarian;
    private Integer prepTimeMinutes;
    private boolean available;
    private Long categoryId;
    private String categoryName;
}
