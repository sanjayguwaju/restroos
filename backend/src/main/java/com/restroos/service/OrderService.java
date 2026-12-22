package com.restroos.service;

import com.restroos.dto.order.OrderItemRequest;
import com.restroos.dto.order.OrderItemResponse;
import com.restroos.dto.order.OrderResponse;
import com.restroos.dto.order.PlaceOrderRequest;
import com.restroos.dto.order.QrOrderRequest;
import com.restroos.entity.DiningTable;
import com.restroos.entity.MenuItem;
import com.restroos.entity.Order;
import com.restroos.entity.OrderItem;
import com.restroos.entity.User;
import com.restroos.enums.OrderStatus;
import com.restroos.enums.OrderType;
import com.restroos.enums.Role;
import com.restroos.enums.TableStatus;
import com.restroos.exception.BadRequestException;
import com.restroos.exception.ResourceNotFoundException;
import com.restroos.repository.DiningTableRepository;
import com.restroos.repository.MenuItemRepository;
import com.restroos.repository.OrderRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class OrderService {

    private final OrderRepository orderRepository;
    private final MenuItemRepository menuItemRepository;
    private final DiningTableRepository tableRepository;
    private final UserService userService;
    private final NotificationService notificationService;

    // Strict state machine: only allowed transitions are permitted
    private static final Map<OrderStatus, Set<OrderStatus>> ALLOWED_TRANSITIONS = Map.of(
            OrderStatus.PLACED, Set.of(OrderStatus.CONFIRMED, OrderStatus.PREPARING, OrderStatus.CANCELLED),
            OrderStatus.CONFIRMED, Set.of(OrderStatus.PREPARING, OrderStatus.CANCELLED),
            OrderStatus.PREPARING, Set.of(OrderStatus.READY, OrderStatus.CANCELLED),
            OrderStatus.READY, Set.of(OrderStatus.SERVED, OrderStatus.DELIVERED),
            OrderStatus.SERVED, Set.of(OrderStatus.PAID),
            OrderStatus.DELIVERED, Set.of(OrderStatus.PAID),
            OrderStatus.PAID, Set.of(),
            OrderStatus.CANCELLED, Set.of()
    );

    @Transactional
    public OrderResponse placeCustomerOrder(String customerEmail, PlaceOrderRequest request) {
        User customer = userService.getByEmailOrThrow(customerEmail);
        return createOrderInternal(customer, customer, request.getOrderType(), request.getTableId(),
                request.getDeliveryAddress(), request.getNotes(), null, null, request.getItems());
    }

    @Transactional
    public OrderResponse placeWaiterOrder(String staffEmail, PlaceOrderRequest request) {
        User waiter = userService.getByEmailOrThrow(staffEmail);
        return createOrderInternal(null, waiter, OrderType.DINE_IN, request.getTableId(),
                null, request.getNotes(), "Walk-in Guest", null, request.getItems());
    }

    @Transactional
    public OrderResponse placeQrOrder(QrOrderRequest request) {
        return createOrderInternal(null, null, OrderType.DINE_IN, request.getTableId(),
                null, request.getNotes(), request.getGuestName().trim(),
                request.getGuestPhone() != null ? request.getGuestPhone().trim() : null,
                request.getItems());
    }

    @Transactional
    public OrderResponse addItemsToMyOrder(Long orderId, String customerEmail, List<OrderItemRequest> newItems) {
        User user = userService.getByEmailOrThrow(customerEmail);
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));

        verifyOwnership(order, user);
        if (order.getStatus() != OrderStatus.PLACED && order.getStatus() != OrderStatus.CONFIRMED) {
            throw new BadRequestException("Cannot add items once the kitchen has started preparing");
        }

        appendItems(order, newItems);
        return toResponse(orderRepository.save(order));
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> getMyOrders(String customerEmail) {
        User customer = userService.getByEmailOrThrow(customerEmail);
        return orderRepository.findByCustomerIdOrderByCreatedAtDesc(customer.getId())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public OrderResponse getCustomerOrderById(Long orderId, String customerEmail) {
        User user = userService.getByEmailOrThrow(customerEmail);
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));
        verifyOwnership(order, user);
        return toResponse(order);
    }

    @Transactional(readOnly = true)
    public OrderResponse trackByOrderNumber(String orderNumber) {
        Order order = orderRepository.findByOrderNumber(orderNumber.trim())
                .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + orderNumber));
        return toResponse(order);
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> getAllOrders() {
        return orderRepository.findAll(Sort.by("createdAt").descending())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> getKitchenQueue() {
        return orderRepository.findByStatusInOrderByCreatedAtAsc(
                List.of(OrderStatus.PLACED, OrderStatus.CONFIRMED, OrderStatus.PREPARING, OrderStatus.READY)
        ).stream().map(this::toResponse).toList();
    }

    @Transactional
    public OrderResponse updateOrderStatus(Long orderId, OrderStatus nextStatus) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));

        Set<OrderStatus> allowed = ALLOWED_TRANSITIONS.getOrDefault(order.getStatus(), Set.of());
        if (!allowed.contains(nextStatus)) {
            throw new BadRequestException("Invalid status transition from " + order.getStatus() + " to " + nextStatus);
        }

        order.setStatus(nextStatus);
        if (nextStatus == OrderStatus.READY) {
            notificationService.notifyStaffType(
                    com.restroos.enums.StaffType.WAITER,
                    "Order Ready to Serve",
                    "Order " + order.getOrderNumber() + " is READY!"
            );
        } else if (nextStatus == OrderStatus.CANCELLED && order.getTable() != null) {
            order.getTable().setStatus(TableStatus.AVAILABLE);
            tableRepository.save(order.getTable());
        }
        return toResponse(orderRepository.save(order));
    }

    private OrderResponse createOrderInternal(
            User customer,
            User createdBy,
            OrderType orderType,
            Long tableId,
            String deliveryAddress,
            String notes,
            String guestName,
            String guestPhone,
            List<OrderItemRequest> itemRequests
    ) {
        DiningTable table = null;
        if (orderType == OrderType.DINE_IN) {
            if (tableId == null) {
                throw new BadRequestException("Table ID is required for DINE_IN orders");
            }
            table = tableRepository.findById(tableId)
                    .orElseThrow(() -> new ResourceNotFoundException("Dining table not found"));
            table.setStatus(TableStatus.OCCUPIED);
            tableRepository.save(table);
        }

        if (orderType == OrderType.DELIVERY && (deliveryAddress == null || deliveryAddress.isBlank())) {
            throw new BadRequestException("Delivery address is required for DELIVERY orders");
        }

        Order order = Order.builder()
                .orderNumber("ORD-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase())
                .customer(customer)
                .createdBy(createdBy)
                .table(table)
                .orderType(orderType)
                .status(OrderStatus.PLACED)
                .deliveryAddress(deliveryAddress)
                .notes(notes)
                .guestName(guestName)
                .guestPhone(guestPhone)
                .totalAmount(BigDecimal.ZERO)
                .build();

        appendItems(order, itemRequests);
        Order saved = orderRepository.save(order);
        notificationService.notifyStaffType(
                com.restroos.enums.StaffType.CHEF,
                "New Order Received",
                "Order " + saved.getOrderNumber() + " (" + saved.getOrderType() + ") placed."
        );
        return toResponse(saved);
    }

    private void appendItems(Order order, List<OrderItemRequest> itemRequests) {
        BigDecimal runningTotal = order.getTotalAmount() != null ? order.getTotalAmount() : BigDecimal.ZERO;
        for (OrderItemRequest req : itemRequests) {
            MenuItem menuItem = menuItemRepository.findById(req.getMenuItemId())
                    .orElseThrow(() -> new ResourceNotFoundException("Menu item not found: " + req.getMenuItemId()));
            if (!menuItem.isAvailable()) {
                throw new BadRequestException("'" + menuItem.getName() + "' is currently sold out");
            }

            BigDecimal unitPrice = menuItem.getPrice();
            BigDecimal subtotal = unitPrice.multiply(BigDecimal.valueOf(req.getQuantity()));

            OrderItem line = OrderItem.builder()
                    .order(order)
                    .menuItem(menuItem)
                    .quantity(req.getQuantity())
                    .unitPrice(unitPrice)
                    .subtotal(subtotal)
                    .build();

            order.getItems().add(line);
            runningTotal = runningTotal.add(subtotal);
        }
        order.setTotalAmount(runningTotal);
    }

    private void verifyOwnership(Order order, User user) {
        if (user.getRole() == Role.ADMIN) return;
        if (order.getCustomer() == null || !order.getCustomer().getId().equals(user.getId())) {
            throw new AccessDeniedException("You do not have permission to access this order");
        }
    }

    public OrderResponse toResponse(Order o) {
        List<OrderItemResponse> itemResponses = o.getItems().stream()
                .map(i -> OrderItemResponse.builder()
                        .id(i.getId())
                        .menuItemId(i.getMenuItem().getId())
                        .menuItemName(i.getMenuItem().getName())
                        .quantity(i.getQuantity())
                        .unitPrice(i.getUnitPrice())
                        .subtotal(i.getSubtotal())
                        .build())
                .toList();

        return OrderResponse.builder()
                .id(o.getId())
                .orderNumber(o.getOrderNumber())
                .customerId(o.getCustomer() != null ? o.getCustomer().getId() : null)
                .customerName(o.getCustomer() != null ? o.getCustomer().getFullName() : null)
                .guestName(o.getGuestName())
                .guestPhone(o.getGuestPhone())
                .tableId(o.getTable() != null ? o.getTable().getId() : null)
                .tableNumber(o.getTable() != null ? o.getTable().getTableNumber() : null)
                .orderType(o.getOrderType())
                .status(o.getStatus())
                .deliveryAddress(o.getDeliveryAddress())
                .notes(o.getNotes())
                .totalAmount(o.getTotalAmount())
                .items(itemResponses)
                .createdAt(o.getCreatedAt())
                .build();
    }
}
