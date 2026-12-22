package com.restroos.service;

import com.restroos.dto.billing.BillResponse;
import com.restroos.dto.billing.GenerateBillRequest;
import com.restroos.dto.payment.MockEsewaInitiateRequest;
import com.restroos.dto.payment.MockEsewaInitiateResponse;
import com.restroos.dto.payment.MockEsewaVerifyRequest;
import com.restroos.entity.Bill;
import com.restroos.entity.Order;
import com.restroos.entity.Payment;
import com.restroos.enums.OrderStatus;
import com.restroos.enums.PaymentMethod;
import com.restroos.enums.PaymentStatus;
import com.restroos.enums.StaffType;
import com.restroos.enums.TableStatus;
import com.restroos.exception.BadRequestException;
import com.restroos.exception.ResourceNotFoundException;
import com.restroos.repository.BillRepository;
import com.restroos.repository.DiningTableRepository;
import com.restroos.repository.OrderRepository;
import com.restroos.repository.PaymentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.UUID;

/**
 * Self-contained Mock eSewa Payment Gateway service.
 * Initiates a signed transaction and automatically verifies & completes payment.
 */
@Service
@RequiredArgsConstructor
public class MockEsewaService {

    private final BillRepository billRepository;
    private final OrderRepository orderRepository;
    private final PaymentRepository paymentRepository;
    private final DiningTableRepository tableRepository;
    private final BillingService billingService;
    private final NotificationService notificationService;

    @Transactional
    public MockEsewaInitiateResponse initiate(MockEsewaInitiateRequest request) {
        Bill bill;
        if (request.getBillId() != null) {
            bill = billRepository.findById(request.getBillId())
                    .orElseThrow(() -> new ResourceNotFoundException("Bill not found"));
        } else if (request.getOrderId() != null) {
            Bill existing = billRepository.findByOrderId(request.getOrderId()).orElse(null);
            if (existing != null) {
                bill = existing;
            } else {
                GenerateBillRequest genReq = new GenerateBillRequest();
                genReq.setOrderId(request.getOrderId());
                genReq.setServiceChargePercent(new BigDecimal("10"));
                genReq.setDiscountAmount(BigDecimal.ZERO);
                genReq.setCouponCode(request.getCouponCode());
                BillResponse created = billingService.generateBill(genReq);
                bill = billRepository.findById(created.getId())
                        .orElseThrow(() -> new ResourceNotFoundException("Bill not found"));
            }
        } else {
            throw new BadRequestException("Either billId or orderId is required");
        }

        if (bill.isPaid()) {
            throw new BadRequestException("This bill is already paid");
        }

        String txnUuid = "ESEWA-" + UUID.randomUUID().toString().substring(0, 10).toUpperCase();

        Payment pending = Payment.builder()
                .bill(bill)
                .amount(bill.getGrandTotal())
                .paymentMethod(PaymentMethod.ONLINE)
                .status(PaymentStatus.PENDING)
                .transactionRef(txnUuid)
                .paidAt(LocalDateTime.now())
                .build();
        paymentRepository.save(pending);

        String rawSig = txnUuid + "|" + bill.getGrandTotal() + "|RESTROOS";
        String signature = Base64.getEncoder().encodeToString(rawSig.getBytes(StandardCharsets.UTF_8));

        return MockEsewaInitiateResponse.builder()
                .billId(bill.getId())
                .billNumber(bill.getBillNumber())
                .orderNumber(bill.getOrder().getOrderNumber())
                .transactionUuid(txnUuid)
                .subtotal(bill.getSubtotal())
                .taxAmount(bill.getTaxAmount())
                .serviceCharge(bill.getServiceCharge())
                .discountAmount(bill.getDiscountAmount())
                .grandTotal(bill.getGrandTotal())
                .merchantName("Restroos Smart Restaurant (Mock eSewa)")
                .signature(signature)
                .status("PENDING")
                .build();
    }

    @Transactional
    public BillResponse verifyAndAccept(MockEsewaVerifyRequest request) {
        Bill bill = billRepository.findById(request.getBillId())
                .orElseThrow(() -> new ResourceNotFoundException("Bill not found"));

        if (bill.isPaid()) {
            return billingService.getBillById(bill.getId());
        }

        Payment payment = paymentRepository.findByBillId(bill.getId()).stream()
                .filter(p -> request.getTransactionUuid().equals(p.getTransactionRef()))
                .findFirst()
                .orElseThrow(() -> new BadRequestException("Invalid eSewa transaction reference"));

        // Auto-accept mock eSewa payment
        payment.setStatus(PaymentStatus.COMPLETED);
        payment.setPaidAt(LocalDateTime.now());
        paymentRepository.save(payment);

        bill.setPaid(true);
        billRepository.save(bill);

        Order order = bill.getOrder();
        order.setStatus(OrderStatus.PAID);
        orderRepository.save(order);

        if (order.getTable() != null) {
            order.getTable().setStatus(TableStatus.AVAILABLE);
            tableRepository.save(order.getTable());
        }

        notificationService.notifyStaffType(
                StaffType.CASHIER,
                "eSewa Payment Accepted",
                "Bill " + bill.getBillNumber() + " (Rs. " + bill.getGrandTotal() + ") paid via Mock eSewa."
        );
        if (order.getCustomer() != null) {
            notificationService.notifyUser(
                    order.getCustomer(),
                    "Payment Successful",
                    "Your eSewa payment of Rs. " + bill.getGrandTotal() + " for " + order.getOrderNumber() + " is confirmed."
            );
        }

        return billingService.getBillById(bill.getId());
    }
}
