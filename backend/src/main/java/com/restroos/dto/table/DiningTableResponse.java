package com.restroos.dto.table;

import com.restroos.enums.TableStatus;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class DiningTableResponse {
    private Long id;
    private String tableNumber;
    private int capacity;
    private TableStatus status;
    private String location;
}
