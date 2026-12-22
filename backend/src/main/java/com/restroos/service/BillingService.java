package com.restroos.service;

import com.restroos.dto.billing.BillResponse;
import com.restroos.dto.billing.GenerateBillRequest;
import com.restroos.dto.billing.PayBillRequest;
import com.restroos.dto.billing.PaymentResponse;
import com.restroos.dto.order.OrderItemResponse;
import com.restroos.entity.Bill;
import com.restroos.entity.Order;
import com.restroos.entity.Payment;
import com.restroos.enums.OrderStatus;
import com.restroos.enums.PaymentStatus;
import com.restroos.enums.TableStatus;
import com.restroos.exception.BadRequestException;
import com.restroos.exception.ResourceNotFoundException;
import com.restroos.repository.BillRepository;
import com.restroos.repository.DiningTableRepository;
import com.restroos.repository.OrderRepository;
import com.restroos.repository.PaymentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class BillingService {

    private static final BigDecimal VAT_RATE = new BigDecimal("0.13"); // 13% VAT

    private final BillRepository billRepository;
    private final OrderRepository orderRepository;
    private final PaymentRepository paymentRepository;
    private final DiningTableRepository tableRepository;
    private final CouponService couponService;

    @Transactional
    public BillResponse generateBill(GenerateBillRequest request) {
        Order order = orderRepository.findById(request.getOrderId())
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));

        if (order.getStatus() == OrderStatus.CANCELLED) {
            throw new BadRequestException("Cannot generate a bill for a cancelled order");
        }

        // Return existing bill if already generated for this order
        Bill existing = billRepository.findByOrderId(order.getId()).orElse(null);
        if (existing != null) {
            return toResponse(existing);
        }

        BigDecimal subtotal = order.getTotalAmount().setScale(2, RoundingMode.HALF_UP);
        BigDecimal taxAmount = subtotal.multiply(VAT_RATE).setScale(2, RoundingMode.HALF_UP);

        BigDecimal svcPct = request.getServiceChargePercent() != null
                ? request.getServiceChargePercent()
                : BigDecimal.ZERO;
        BigDecimal serviceCharge = subtotal.multiply(svcPct)
                .divide(new BigDecimal("100"), 2, RoundingMode.HALF_UP);

        BigDecimal discount = request.getDiscountAmount() != null
                ? request.getDiscountAmount().setScale(2, RoundingMode.HALF_UP)
                : BigDecimal.ZERO;

        if (request.getCouponCode() != null && !request.getCouponCode().isBlank()) {
            discount = discount.add(couponService.calculateDiscount(request.getCouponCode(), subtotal));
        }

        if (discount.compareTo(subtotal.add(taxAmount).add(serviceCharge)) > 0) {
            throw new BadRequestException("Discount cannot exceed total amount");
        }

        BigDecimal grandTotal = subtotal.add(taxAmount).add(serviceCharge).subtract(discount)
                .setScale(2, RoundingMode.HALF_UP);

        Bill bill = Bill.builder()
                .billNumber("INV-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase())
                .order(order)
                .subtotal(subtotal)
                .taxAmount(taxAmount)
                .serviceCharge(serviceCharge)
                .discountAmount(discount)
                .grandTotal(grandTotal)
                .paid(false)
                .build();

        return toResponse(billRepository.save(bill));
    }

    @Transactional
    public BillResponse payBill(Long billId, PayBillRequest request) {
        Bill bill = billRepository.findById(billId)
                .orElseThrow(() -> new ResourceNotFoundException("Bill not found"));

        if (bill.isPaid()) {
            throw new BadRequestException("This bill is already paid");
        }

        String ref = request.getTransactionRef() != null && !request.getTransactionRef().isBlank()
                ? request.getTransactionRef().trim()
                : "TXN-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();

        Payment payment = Payment.builder()
                .bill(bill)
                .amount(bill.getGrandTotal())
                .paymentMethod(request.getPaymentMethod())
                .status(PaymentStatus.COMPLETED)
                .transactionRef(ref)
                .paidAt(LocalDateTime.now())
                .build();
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

        return toResponse(bill);
    }

    @Transactional(readOnly = true)
    public List<BillResponse> listBills(boolean unpaidOnly) {
        List<Bill> bills = unpaidOnly
                ? billRepository.findByPaidFalseOrderByCreatedAtDesc()
                : billRepository.findAll(Sort.by("createdAt").descending());
        return bills.stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public BillResponse getBillById(Long id) {
        Bill bill = billRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Bill not found"));
        return toResponse(bill);
    }

    private BillResponse toResponse(Bill b) {
        Order o = b.getOrder();
        String customerOrGuest = o.getCustomer() != null
                ? o.getCustomer().getFullName()
                : (o.getGuestName() != null ? o.getGuestName() : "Walk-in Guest");

        List<OrderItemResponse> itemDTOs = o.getItems().stream()
                .map(i -> OrderItemResponse.builder()
                        .id(i.getId())
                        .menuItemId(i.getMenuItem().getId())
                        .menuItemName(i.getMenuItem().getName())
                        .quantity(i.getQuantity())
                        .unitPrice(i.getUnitPrice())
                        .subtotal(i.getSubtotal())
                        .build())
                .toList();

        List<PaymentResponse> paymentDTOs = paymentRepository.findByBillId(b.getId()).stream()
                .map(p -> PaymentResponse.builder()
                        .id(p.getId())
                        .amount(p.getAmount())
                        .paymentMethod(p.getPaymentMethod())
                        .status(p.getStatus())
                        .transactionRef(p.getTransactionRef())
                        .paidAt(p.getPaidAt())
                        .build())
                .toList();

        return BillResponse.builder()
                .id(b.getId())
                .billNumber(b.getBillNumber())
                .orderId(o.getId())
                .orderNumber(o.getOrderNumber())
                .orderType(o.getOrderType())
                .tableNumber(o.getTable() != null ? o.getTable().getTableNumber() : null)
                .customerName(customerOrGuest)
                .subtotal(b.getSubtotal())
                .taxAmount(b.getTaxAmount())
                .serviceCharge(b.getServiceCharge())
                .discountAmount(b.getDiscountAmount())
                .grandTotal(b.getGrandTotal())
                .paid(b.isPaid())
                .items(itemDTOs)
                .payments(paymentDTOs)
                .createdAt(b.getCreatedAt())
                .build();
    }
}
