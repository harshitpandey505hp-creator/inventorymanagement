import api from './api';
import { Order, OrderCreate, PaginatedResponse, OrderQueryParams, OrderStatus } from '@/types';

export const orderService = {
  async getAll(params?: OrderQueryParams): Promise<PaginatedResponse<Order>> {
    const response = await api.get<PaginatedResponse<Order>>('/orders', { params });
    return response.data;
  },

  async getById(id: number): Promise<Order> {
    const response = await api.get<Order>(`/orders/${id}`);
    return response.data;
  },

  async create(data: OrderCreate): Promise<Order> {
    const response = await api.post<Order>('/orders', data);
    return response.data;
  },

  async updateStatus(id: number, status: OrderStatus): Promise<Order> {
    const response = await api.put<Order>(`/orders/${id}`, { order_status: status });
    return response.data;
  },

  async update(id: number, data: { order_status?: OrderStatus; notes?: string }): Promise<Order> {
    const response = await api.put<Order>(`/orders/${id}`, data);
    return response.data;
  },
};
