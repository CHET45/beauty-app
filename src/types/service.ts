export type Service = {
  id: number;
  name: string;
  description: string | null;
  duration_minutes: number;
  price: string;
  is_active: boolean;
};

export type ServicePayload = {
  name: string;
  description: string | null;
  duration_minutes: number;
  price: number;
  is_active: boolean;
};
