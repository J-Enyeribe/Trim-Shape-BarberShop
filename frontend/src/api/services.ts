import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api/v1";

const api = axios.create({
  baseURL: API_BASE_URL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const tokenApi = {
  issueToken: (userId: number, barberId: number) => 
    api.post(`/tokens/issue?userId=${userId}&barberId=${barberId}`),
  
  getQueueForBarber: (barberId: number) => 
    api.get(`/tokens/barber/${barberId}`),
  
  getCustomerTokenStatus: (userId: number, barberId: number) => 
    api.get(`/tokens/customer/${userId}/${barberId}`),
  
  callNextCustomer: (barberId: number) => 
    api.post(`/tokens/call-next?barberId=${barberId}`),
  
  cancelToken: (tokenId: number) => 
    api.delete(`/tokens/${tokenId}`),
};

export const bookingApi = {
  createBooking: (userId: number, barberId: number, serviceName: string, appointmentTime: string) => 
    api.post(`/bookings/create?userId=${userId}&barberId=${barberId}&serviceName=${serviceName}&appointmentTime=${appointmentTime}`),
  
  getBarberBookings: (barberId: number, start: string, end: string) => 
    api.get(`/bookings/barber/${barberId}?start=${start}&end=${end}`),
  
  getCustomerBookings: (userId: number) => 
    api.get(`/bookings/customer/${userId}`),
  
  cancelBooking: (bookingId: number) => 
    api.delete(`/bookings/${bookingId}/cancel`),
  
  completeBooking: (bookingId: number) => 
    api.post(`/bookings/${bookingId}/complete`),
};

export const productApi = {
  getAllProducts: () => api.get("/products"),
  getProductById: (id: number) => api.get(`/products/${id}`),
  createProduct: (product: any) => api.post("/products", product),
  updateProduct: (id: number, product: any) => api.put(`/products/${id}`, product),
  deleteProduct: (id: number) => api.delete(`/products/${id}`),
  updateStock: (id: number, quantityChange: number) => 
    api.patch(`/products/${id}/stock?quantityChange=${quantityChange}`),
};

export const barberApi = {
  getAllBarbers: () => api.get("/barbers"),
  getBarberById: (id: number) => api.get(`/barbers/${id}`),
};

