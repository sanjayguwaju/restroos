package com.restroos.dto.menu;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class MenuItemRequest {

    @NotBlank(message = "Item name is required")
    @Size(max = 120, message = "Item name must be under 120 characters")
    private String name;

    @Size(max = 500, message = "Description must be under 500 characters")
    private String description;

    @NotNull(message = "Price is required")
    @DecimalMin(value = "0.01", message = "Price must be greater than 0")
    private BigDecimal price;

    private String imageUrl;

    private boolean vegetarian = false;

    @Min(value = 1, message = "Preparation time must be at least 1 minute")
    private Integer prepTimeMinutes = 15;

    private boolean available = true;

    @NotNull(message = "Category ID is required")
    private Long categoryId;
}
