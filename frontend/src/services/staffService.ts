import api from "./api";

export type StaffType = "WAITER" | "CHEF" | "CASHIER";

export interface StaffMember {
  id: number;
  fullName: string;
  email: string;
  phone: string | null;
  staffType: StaffType | null;
  employeeCode: string | null;
  hireDate: string | null;
  salary: number | null;
  active: boolean;
}

export interface CreateStaffPayload {
  fullName: string;
  email: string;
  password: string;
  phone?: string;
  staffType: StaffType;
  employeeCode?: string;
  salary?: number;
}

export const staffService = {
  async getAll(): Promise<StaffMember[]> {
    const { data } = await api.get<StaffMember[]>("/admin/staff");
    return data;
  },

  async create(payload: CreateStaffPayload): Promise<StaffMember> {
    const { data } = await api.post<StaffMember>("/admin/staff", payload);
    return data;
  },

  async toggleActive(id: number): Promise<StaffMember> {
    const { data } = await api.patch<StaffMember>(`/admin/staff/${id}/toggle-active`);
    return data;
  },
};
