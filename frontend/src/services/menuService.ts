import api from "./api";

export interface Category {
  id: number;
  name: string;
  description: string | null;
  displayOrder: number;
  active: boolean;
}

export interface MenuItem {
  id: number;
  name: string;
  description: string | null;
  price: number;
  imageUrl: string | null;
  vegetarian: boolean;
  prepTimeMinutes: number | null;
  available: boolean;
  categoryId: number;
  categoryName: string;
}

export interface CategoryPayload {
  name: string;
  description?: string;
  displayOrder?: number;
  active?: boolean;
}

export interface MenuItemPayload {
  name: string;
  description?: string;
  price: number;
  vegetarian: boolean;
  prepTimeMinutes?: number;
  available: boolean;
  categoryId: number;
}

export const menuService = {
  async getPublicCategories(): Promise<Category[]> {
    const { data } = await api.get<Category[]>("/menu/categories");
    return data;
  },

  async getPublicItems(params?: {
    categoryId?: number;
    search?: string;
    vegetarian?: boolean;
    sort?: string;
  }): Promise<MenuItem[]> {
    const { data } = await api.get<MenuItem[]>("/menu/items", { params });
    return data;
  },

  async getAdminCategories(): Promise<Category[]> {
    const { data } = await api.get<Category[]>("/admin/menu/categories");
    return data;
  },

  async createCategory(payload: CategoryPayload): Promise<Category> {
    const { data } = await api.post<Category>("/admin/menu/categories", payload);
    return data;
  },

  async deleteCategory(id: number): Promise<void> {
    await api.delete(`/admin/menu/categories/${id}`);
  },

  async getAdminItems(): Promise<MenuItem[]> {
    const { data } = await api.get<MenuItem[]>("/admin/menu/items");
    return data;
  },

  async createItem(payload: MenuItemPayload): Promise<MenuItem> {
    const { data } = await api.post<MenuItem>("/admin/menu/items", payload);
    return data;
  },

  async toggleAvailability(id: number): Promise<MenuItem> {
    const { data } = await api.patch<MenuItem>(`/admin/menu/items/${id}/availability`);
    return data;
  },

  async uploadPhoto(id: number, file: File): Promise<MenuItem> {
    const formData = new FormData();
    formData.append("file", file);
    const { data } = await api.post<MenuItem>(`/admin/menu/items/${id}/photo`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return data;
  },

  async deleteItem(id: number): Promise<void> {
    await api.delete(`/admin/menu/items/${id}`);
  },
};
