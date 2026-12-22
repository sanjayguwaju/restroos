package com.restroos.dto.payment;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class MockEsewaVerifyRequest {

    @NotNull(message = "Bill ID is required")
    private Long billId;

    @NotBlank(message = "Transaction UUID is required")
    private String transactionUuid;

    private String esewaId;
}
