import api from "./api";
import type { BillDTO } from "./billingService";

export interface MockEsewaInitiateDTO {
  billId: number;
  billNumber: string;
  orderNumber: string;
  transactionUuid: string;
  subtotal: number;
  taxAmount: number;
  serviceCharge: number;
  discountAmount: number;
  grandTotal: number;
  merchantName: string;
  signature: string;
  status: string;
}

export const mockEsewaService = {
  async initiate(payload: {
    orderId?: number;
    billId?: number;
    couponCode?: string;
  }): Promise<MockEsewaInitiateDTO> {
    const { data } = await api.post<MockEsewaInitiateDTO>(
      "/public/mock-esewa/initiate",
      payload,
    );
    return data;
  },

  async verifyAndAccept(payload: {
    billId: number;
    transactionUuid: string;
    esewaId?: string;
  }): Promise<BillDTO> {
    const { data } = await api.post<BillDTO>(
      "/public/mock-esewa/verify",
      payload,
    );
    return data;
  },
};
