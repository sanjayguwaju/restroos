import api from "./api";

export type ReservationStatus =
  | "PENDING"
  | "CONFIRMED"
  | "REJECTED"
  | "CANCELLED"
  | "COMPLETED";

export interface Reservation {
  id: number;
  customerId: number;
  customerName: string;
  customerEmail: string;
  tableId: number;
  tableNumber: string;
  tableCapacity: number;
  reservationDate: string;
  timeSlot: string;
  guestCount: number;
  specialRequest: string | null;
  status: ReservationStatus;
  createdAt: string;
}

export interface ReservationPayload {
  tableId: number;
  reservationDate: string;
  timeSlot: string;
  guestCount: number;
  specialRequest?: string;
}

export const reservationService = {
  async bookTable(payload: ReservationPayload): Promise<Reservation> {
    const { data } = await api.post<Reservation>("/customer/reservations", payload);
    return data;
  },

  async getMyReservations(): Promise<Reservation[]> {
    const { data } = await api.get<Reservation[]>("/customer/reservations");
    return data;
  },

  async cancel(id: number): Promise<Reservation> {
    const { data } = await api.patch<Reservation>(`/customer/reservations/${id}/cancel`);
    return data;
  },

  async reschedule(id: number, payload: ReservationPayload): Promise<Reservation> {
    const { data } = await api.put<Reservation>(`/customer/reservations/${id}/reschedule`, payload);
    return data;
  },

  async getAllForStaff(): Promise<Reservation[]> {
    const { data } = await api.get<Reservation[]>("/staff/reservations");
    return data;
  },

  async updateStatus(id: number, status: ReservationStatus): Promise<Reservation> {
    const { data } = await api.patch<Reservation>(`/staff/reservations/${id}/status`, null, {
      params: { status },
    });
    return data;
  },
};
