export type Specialist = {
  id: number;
  name: string;
  title: string | null;
  phone: string | null;
  bio: string | null;
  photo_url: string | null;
  is_active: boolean;
  // Present on admin payloads (eager-loaded); the public list omits it.
  service_ids?: number[];
};

export type SpecialistPayload = {
  name: string;
  title: string | null;
  phone: string;
  bio: string | null;
  photo_url: string | null;
  is_active: boolean;
  service_ids: number[];
};
