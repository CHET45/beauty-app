export type Service = {
  id: number;
  name: string;
  duration_minutes: number;
  price: string;
  is_active: boolean;
};

export type ServicePayload = {
  name: string;
  duration_minutes: number;
  price: number;
  is_active: boolean;
};
