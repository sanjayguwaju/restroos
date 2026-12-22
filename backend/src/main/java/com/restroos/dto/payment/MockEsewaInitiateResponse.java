package com.restroos.dto.payment;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;

@Getter
@Builder
public class MockEsewaInitiateResponse {
    private Long billId;
    private String billNumber;
    private String orderNumber;
    private String transactionUuid;
    private BigDecimal subtotal;
    private BigDecimal taxAmount;
    private BigDecimal serviceCharge;
    private BigDecimal discountAmount;
    private BigDecimal grandTotal;
    private String merchantName;
    private String signature;
    private String status;
}
