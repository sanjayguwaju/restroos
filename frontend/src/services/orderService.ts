import api from "./api";

export type OrderType = "DINE_IN" | "TAKEAWAY" | "PICKUP" | "DELIVERY";
export type OrderStatus =
  | "PLACED"
  | "CONFIRMED"
  | "PREPARING"
  | "READY"
  | "SERVED"
  | "DELIVERED"
  | "PAID"
  | "CANCELLED";

export interface OrderItemDTO {
  id: number;
  menuItemId: number;
  menuItemName: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface OrderDTO {
  id: number;
  orderNumber: string;
  customerId: number | null;
  customerName: string | null;
  guestName: string | null;
  guestPhone: string | null;
  tableId: number | null;
  tableNumber: string | null;
  orderType: OrderType;
  status: OrderStatus;
  deliveryAddress: string | null;
  notes: string | null;
  totalAmount: number;
  items: OrderItemDTO[];
  createdAt: string;
}

export interface PlaceOrderPayload {
  orderType: OrderType;
  tableId?: number;
  deliveryAddress?: string;
  notes?: string;
  items: { menuItemId: number; quantity: number }[];
}

export interface QrOrderPayload {
  tableId: number;
  guestName: string;
  guestPhone?: string;
  notes?: string;
  items: { menuItemId: number; quantity: number }[];
}

export const orderService = {
  async placeCustomerOrder(payload: PlaceOrderPayload): Promise<OrderDTO> {
    const { data } = await api.post<OrderDTO>("/customer/orders", payload);
    return data;
  },

  async getMyOrders(): Promise<OrderDTO[]> {
    const { data } = await api.get<OrderDTO[]>("/customer/orders");
    return data;
  },

  async placeWaiterOrder(payload: PlaceOrderPayload): Promise<OrderDTO> {
    const { data } = await api.post<OrderDTO>("/staff/orders", payload);
    return data;
  },

  async getStaffOrders(): Promise<OrderDTO[]> {
    const { data } = await api.get<OrderDTO[]>("/staff/orders");
    return data;
  },

  async getKitchenQueue(): Promise<OrderDTO[]> {
    const { data } = await api.get<OrderDTO[]>("/staff/orders/kitchen-queue");
    return data;
  },

  async updateOrderStatus(id: number, status: OrderStatus): Promise<OrderDTO> {
    const { data } = await api.patch<OrderDTO>(`/staff/orders/${id}/status`, null, {
      params: { status },
    });
    return data;
  },

  async placeQrOrder(payload: QrOrderPayload): Promise<OrderDTO> {
    const { data } = await api.post<OrderDTO>("/public/orders/qr", payload);
    return data;
  },

  async trackOrder(orderNumber: string): Promise<OrderDTO> {
    const { data } = await api.get<OrderDTO>(`/public/orders/track/${orderNumber}`);
    return data;
  },
};
