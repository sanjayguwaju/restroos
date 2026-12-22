import api from "./api";
import type { OrderItemDTO, OrderType } from "./orderService";

export type PaymentMethod = "CASH" | "CARD" | "ONLINE";

export interface PaymentDTO {
  id: number;
  amount: number;
  paymentMethod: PaymentMethod;
  status: string;
  transactionRef: string;
  paidAt: string;
}

export interface BillDTO {
  id: number;
  billNumber: string;
  orderId: number;
  orderNumber: string;
  orderType: OrderType;
  tableNumber: string | null;
  customerName: string;
  subtotal: number;
  taxAmount: number;
  serviceCharge: number;
  discountAmount: number;
  grandTotal: number;
  paid: boolean;
  items: OrderItemDTO[];
  payments: PaymentDTO[];
  createdAt: string;
}

export const billingService = {
  async listBills(unpaidOnly = false): Promise<BillDTO[]> {
    const { data } = await api.get<BillDTO[]>("/staff/bills", { params: { unpaidOnly } });
    return data;
  },

  async getBill(id: number): Promise<BillDTO> {
    const { data } = await api.get<BillDTO>(`/staff/bills/${id}`);
    return data;
  },

  async generateBill(
    orderId: number,
    serviceChargePercent = 10,
    discountAmount = 0,
    couponCode?: string,
  ): Promise<BillDTO> {
    const { data } = await api.post<BillDTO>("/staff/bills/generate", {
      orderId,
      serviceChargePercent,
      discountAmount,
      couponCode: couponCode || undefined,
    });
    return data;
  },

  async payBill(id: number, paymentMethod: PaymentMethod): Promise<BillDTO> {
    const { data } = await api.post<BillDTO>(`/staff/bills/${id}/pay`, {
      paymentMethod,
    });
    return data;
  },
};
