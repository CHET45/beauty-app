import { useCallback, useState } from 'react';
import type { ServicePayload } from '@/types/service';

type ServiceFormValues = {
  name: string;
  duration: string;
  price: string;
  isActive: boolean;
};

const EMPTY: ServiceFormValues = {
  name: '',
  duration: '',
  price: '',
  isActive: true,
};

export function useServiceForm(initial?: Partial<ServiceFormValues>) {
  const [name, setName] = useState(initial?.name ?? EMPTY.name);
  const [duration, setDuration] = useState(initial?.duration ?? EMPTY.duration);
  const [price, setPrice] = useState(initial?.price ?? EMPTY.price);
  const [isActive, setIsActive] = useState(initial?.isActive ?? EMPTY.isActive);
  const [error, setError] = useState<string | null>(null);

  const reset = useCallback(() => {
    setName(EMPTY.name);
    setDuration(EMPTY.duration);
    setPrice(EMPTY.price);
    setIsActive(EMPTY.isActive);
    setError(null);
  }, []);

  const buildPayload = useCallback((): ServicePayload | null => {
    if (!name.trim()) {
      setError('Service name is required.');
      return null;
    }
    const dur = Number(duration);
    if (!Number.isInteger(dur) || dur < 5) {
      setError('Duration must be a whole number of at least 5 minutes.');
      return null;
    }
    const pr = Number(price);
    if (Number.isNaN(pr) || pr < 0) {
      setError('Price must be a number of 0 or more.');
      return null;
    }
    setError(null);
    return {
      name: name.trim(),
      duration_minutes: dur,
      price: pr,
      is_active: isActive,
    };
  }, [name, duration, price, isActive]);

  return {
    values: { name, duration, price, isActive },
    set: {
      name: setName,
      duration: setDuration,
      price: setPrice,
      isActive: setIsActive,
    },
    error,
    setError,
    reset,
    buildPayload,
  };
}

export type ServiceForm = ReturnType<typeof useServiceForm>;
