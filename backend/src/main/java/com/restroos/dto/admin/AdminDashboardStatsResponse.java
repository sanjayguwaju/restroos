package com.restroos.dto.admin;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.util.List;

@Getter
@Builder
public class AdminDashboardStatsResponse {
    private BigDecimal todaySales;
    private BigDecimal totalSales;
    private long todayOrders;
    private long totalOrders;
    private long todayReservations;
    private long totalCustomers;
    private long activeTables;
    private long totalTables;
    private List<TopItemStat> topSellingItems;
    private List<OrderTypeStat> ordersByType;
    private List<DailySalesStat> dailySales;

    @Getter
    @Builder
    public static class TopItemStat {
        private String name;
        private long quantitySold;
        private BigDecimal revenue;
    }

    @Getter
    @Builder
    public static class OrderTypeStat {
        private String orderType;
        private long count;
    }

    @Getter
    @Builder
    public static class DailySalesStat {
        private String date;
        private BigDecimal sales;
    }
}
