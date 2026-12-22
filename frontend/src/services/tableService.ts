import api from "./api";

export type TableStatus = "AVAILABLE" | "OCCUPIED" | "RESERVED";

export interface DiningTable {
  id: number;
  tableNumber: string;
  capacity: number;
  status: TableStatus;
  location: string | null;
}

export interface DiningTablePayload {
  tableNumber: string;
  capacity: number;
  status?: TableStatus;
  location?: string;
}

export const tableService = {
  async getPublicTables(): Promise<DiningTable[]> {
    const { data } = await api.get<DiningTable[]>("/public/tables");
    return data;
  },

  async getPublicTable(id: number): Promise<DiningTable> {
    const { data } = await api.get<DiningTable>(`/public/tables/${id}`);
    return data;
  },

  async getAdminTables(): Promise<DiningTable[]> {
    const { data } = await api.get<DiningTable[]>("/admin/tables");
    return data;
  },

  async createTable(payload: DiningTablePayload): Promise<DiningTable> {
    const { data } = await api.post<DiningTable>("/admin/tables", payload);
    return data;
  },

  async updateStatus(id: number, status: TableStatus): Promise<DiningTable> {
    const { data } = await api.patch<DiningTable>(`/admin/tables/${id}/status`, null, {
      params: { status },
    });
    return data;
  },

  async deleteTable(id: number): Promise<void> {
    await api.delete(`/admin/tables/${id}`);
  },
};
