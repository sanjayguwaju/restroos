package com.restroos.dto.staff;

import com.restroos.enums.StaffType;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class CreateStaffRequest {

    @NotBlank(message = "Full name is required")
    @Size(min = 2, max = 100)
    private String fullName;

    @NotBlank(message = "Email is required")
    @Email(message = "Please enter a valid email")
    private String email;

    @NotBlank(message = "Password is required")
    @Size(min = 6, max = 100)
    private String password;

    @Size(max = 20)
    private String phone;

    @NotNull(message = "Staff type is required (WAITER, CHEF, or CASHIER)")
    private StaffType staffType;

    @Size(max = 30)
    private String employeeCode;

    private BigDecimal salary;
}
