import api from "./api";

export type CouponType = "PERCENTAGE" | "FIXED";

export interface CouponDTO {
  id: number;
  code: string;
  description: string | null;
  discountType: CouponType;
  discountValue: number;
  minOrderAmount: number;
  expiryDate: string;
  active: boolean;
}

export interface CouponPayload {
  code: string;
  description?: string;
  discountType: CouponType;
  discountValue: number;
  minOrderAmount: number;
  expiryDate: string;
}

export interface ValidateCouponDTO {
  code: string;
  valid: boolean;
  discountAmount: number;
  message: string;
}

export const couponService = {
  async list(): Promise<CouponDTO[]> {
    const { data } = await api.get<CouponDTO[]>("/admin/coupons");
    return data;
  },

  async create(payload: CouponPayload): Promise<CouponDTO> {
    const { data } = await api.post<CouponDTO>("/admin/coupons", payload);
    return data;
  },

  async toggleActive(id: number): Promise<CouponDTO> {
    const { data } = await api.patch<CouponDTO>(`/admin/coupons/${id}/toggle-active`);
    return data;
  },

  async remove(id: number): Promise<void> {
    await api.delete(`/admin/coupons/${id}`);
  },

  async validate(code: string, subtotal: number): Promise<ValidateCouponDTO> {
    const { data } = await api.get<ValidateCouponDTO>("/public/coupons/validate", {
      params: { code, subtotal },
    });
    return data;
  },
};
