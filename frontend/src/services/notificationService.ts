import api from "./api";

export interface NotificationDTO {
  id: number;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export const notificationService = {
  async getMy(): Promise<NotificationDTO[]> {
    const { data } = await api.get<NotificationDTO[]>("/notifications/my");
    return data;
  },

  async getUnreadCount(): Promise<number> {
    const { data } = await api.get<{ count: number }>("/notifications/unread-count");
    return data.count;
  },

  async markAsRead(id: number): Promise<void> {
    await api.patch(`/notifications/${id}/read`);
  },
};
