export interface User {
  id: number;
  name: string;
  email: string;
  phoneNumber?: string;
  role: string;
}

export interface Barber {
  barberProfileId: number;
  id?: number; // This is the userId
  name?: string;
  email?: string;
  phoneNumber?: string;
  role?: string;
  shopName: string;
  address: string;
  city: string;
  pinCode: string;
  servicesOffered: string;
  startingPrice: number;
  isBarberProfileUpdated: boolean;
  queueLength?: number;
  estimatedFinishTime?: string;
  status?: "available" | "busy" | "break";
}
