export interface BarberProfileBrief {
  user: {
    name: string;
  };
}

export interface Token {
  id: number;
  tokenNumber: number;
  status: 'PENDING' | 'SERVED' | 'SKIPPED';
  barberProfile: BarberProfileBrief;
  requestedAt?: string;
  servedAt?: string;
}
