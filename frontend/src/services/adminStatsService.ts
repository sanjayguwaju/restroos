import api from "./api";

export interface AdminStatsDTO {
  todaySales: number;
  totalSales: number;
  todayOrders: number;
  totalOrders: number;
  todayReservations: number;
  totalCustomers: number;
  activeTables: number;
  totalTables: number;
  topSellingItems: { name: string; quantitySold: number; revenue: number }[];
  ordersByType: { orderType: string; count: number }[];
  dailySales: { date: string; sales: number }[];
}

export const adminStatsService = {
  async getStats(): Promise<AdminStatsDTO> {
    const { data } = await api.get<AdminStatsDTO>("/admin/stats");
    return data;
  },
};
