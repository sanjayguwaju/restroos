package com.restroos.dto.menu;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class CategoryRequest {

    @NotBlank(message = "Category name is required")
    @Size(max = 80, message = "Category name must be under 80 characters")
    private String name;

    @Size(max = 255, message = "Description must be under 255 characters")
    private String description;

    private Integer displayOrder = 0;

    private Boolean active = true;
}
