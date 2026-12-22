package com.restroos.service;

import com.restroos.dto.admin.AdminDashboardStatsResponse;
import com.restroos.entity.Bill;
import com.restroos.entity.Order;
import com.restroos.entity.OrderItem;
import com.restroos.enums.OrderStatus;
import com.restroos.enums.Role;
import com.restroos.enums.TableStatus;
import com.restroos.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;

@Service
@RequiredArgsConstructor
public class AdminStatsService {

    private final BillRepository billRepository;
    private final OrderRepository orderRepository;
    private final ReservationRepository reservationRepository;
    private final UserRepository userRepository;
    private final DiningTableRepository tableRepository;

    @Transactional(readOnly = true)
    public AdminDashboardStatsResponse getStats() {
        LocalDate today = LocalDate.now();

        List<Bill> paidBills = billRepository.findAll().stream()
                .filter(Bill::isPaid)
                .toList();

        BigDecimal totalSales = paidBills.stream()
                .map(Bill::getGrandTotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal todaySales = paidBills.stream()
                .filter(b -> b.getCreatedAt().toLocalDate().equals(today))
                .map(Bill::getGrandTotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        List<Order> allOrders = orderRepository.findAll();
        long todayOrders = allOrders.stream()
                .filter(o -> o.getCreatedAt().toLocalDate().equals(today))
                .count();

        long todayReservations = reservationRepository.findByReservationDateOrderByTimeSlotAsc(today).size();
        long totalCustomers = userRepository.findByRole(Role.CUSTOMER).size();

        long totalTables = tableRepository.count();
        long activeTables = tableRepository.findByStatus(TableStatus.OCCUPIED).size();

        // Top selling items (from non-cancelled orders)
        Map<String, long[]> qtyMap = new HashMap<>();
        Map<String, BigDecimal> revMap = new HashMap<>();
        for (Order o : allOrders) {
            if (o.getStatus() == OrderStatus.CANCELLED) continue;
            for (OrderItem item : o.getItems()) {
                String name = item.getMenuItem().getName();
                qtyMap.computeIfAbsent(name, k -> new long[1])[0] += item.getQuantity();
                revMap.merge(name, item.getSubtotal(), BigDecimal::add);
            }
        }
        List<AdminDashboardStatsResponse.TopItemStat> topItems = qtyMap.entrySet().stream()
                .sorted((a, b) -> Long.compare(b.getValue()[0], a.getValue()[0]))
                .limit(5)
                .map(e -> AdminDashboardStatsResponse.TopItemStat.builder()
                        .name(e.getKey())
                        .quantitySold(e.getValue()[0])
                        .revenue(revMap.getOrDefault(e.getKey(), BigDecimal.ZERO))
                        .build())
                .toList();

        // Orders by type
        Map<String, Long> typeCounts = new LinkedHashMap<>();
        for (Order o : allOrders) {
            typeCounts.merge(o.getOrderType().name(), 1L, Long::sum);
        }
        List<AdminDashboardStatsResponse.OrderTypeStat> ordersByType = typeCounts.entrySet().stream()
                .map(e -> AdminDashboardStatsResponse.OrderTypeStat.builder()
                        .orderType(e.getKey())
                        .count(e.getValue())
                        .build())
                .toList();

        // Daily sales for last 7 days
        Map<LocalDate, BigDecimal> dailyMap = new LinkedHashMap<>();
        for (int i = 6; i >= 0; i--) {
            dailyMap.put(today.minusDays(i), BigDecimal.ZERO);
        }
        for (Bill b : paidBills) {
            LocalDate d = b.getCreatedAt().toLocalDate();
            if (dailyMap.containsKey(d)) {
                dailyMap.put(d, dailyMap.get(d).add(b.getGrandTotal()));
            }
        }
        List<AdminDashboardStatsResponse.DailySalesStat> dailySales = dailyMap.entrySet().stream()
                .map(e -> AdminDashboardStatsResponse.DailySalesStat.builder()
                        .date(e.getKey().toString())
                        .sales(e.getValue())
                        .build())
                .toList();

        return AdminDashboardStatsResponse.builder()
                .todaySales(todaySales)
                .totalSales(totalSales)
                .todayOrders(todayOrders)
                .totalOrders(allOrders.size())
                .todayReservations(todayReservations)
                .totalCustomers(totalCustomers)
                .activeTables(activeTables)
                .totalTables(totalTables)
                .topSellingItems(topItems)
                .ordersByType(ordersByType)
                .dailySales(dailySales)
                .build();
    }
}
