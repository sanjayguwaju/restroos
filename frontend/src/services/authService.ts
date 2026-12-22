import api from "./api";

export type Role = "ADMIN" | "CUSTOMER" | "STAFF";
export type StaffType = "WAITER" | "CHEF" | "CASHIER" | null;

export interface UserResponse {
  id: number;
  fullName: string;
  email: string;
  phone: string | null;
  role: Role;
  staffType: StaffType;
  active: boolean;
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  tokenType: string;
  user: UserResponse;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  password: string;
  phone?: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface UpdateProfilePayload {
  fullName: string;
  phone?: string;
}

export const authService = {
  async register(payload: RegisterPayload): Promise<AuthResponse> {
    const { data } = await api.post<AuthResponse>("/auth/register", payload);
    return data;
  },

  async login(payload: LoginPayload): Promise<AuthResponse> {
    const { data } = await api.post<AuthResponse>("/auth/login", payload);
    return data;
  },

  async forgotPassword(email: string): Promise<{ message: string; resetToken: string }> {
    const { data } = await api.post("/auth/forgot-password", { email });
    return data;
  },

  async resetPassword(token: string, newPassword: string): Promise<{ message: string }> {
    const { data } = await api.post("/auth/reset-password", { token, newPassword });
    return data;
  },

  async getMe(): Promise<UserResponse> {
    const { data } = await api.get<UserResponse>("/users/me");
    return data;
  },

  async updateMe(payload: UpdateProfilePayload): Promise<UserResponse> {
    const { data } = await api.put<UserResponse>("/users/me", payload);
    return data;
  },
};
