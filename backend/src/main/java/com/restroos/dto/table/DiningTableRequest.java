package com.restroos.dto.table;

import com.restroos.enums.TableStatus;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class DiningTableRequest {

    @NotBlank(message = "Table number is required")
    @Size(max = 20, message = "Table number must be under 20 characters")
    private String tableNumber;

    @Min(value = 1, message = "Capacity must be at least 1")
    private int capacity;

    private TableStatus status = TableStatus.AVAILABLE;

    @Size(max = 80, message = "Location must be under 80 characters")
    private String location;
}
