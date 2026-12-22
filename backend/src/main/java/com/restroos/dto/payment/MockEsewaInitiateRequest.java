package com.restroos.dto.payment;

import lombok.Data;

@Data
public class MockEsewaInitiateRequest {
    private Long orderId;
    private Long billId;
    private String couponCode;
}
