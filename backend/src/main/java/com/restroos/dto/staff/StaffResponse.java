package com.restroos.dto.staff;

import com.restroos.enums.StaffType;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@Builder
public class StaffResponse {
    private Long id;
    private String fullName;
    private String email;
    private String phone;
    private StaffType staffType;
    private String employeeCode;
    private LocalDate hireDate;
    private BigDecimal salary;
    private boolean active;
}
