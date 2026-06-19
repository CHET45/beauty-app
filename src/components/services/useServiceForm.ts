import { useCallback, useState } from 'react';
import { useI18n } from '@/lib/i18n';
import type { ServicePayload } from '@/types/service';

type ServiceFormValues = {
  name: string;
  description: string;
  duration: string;
  price: string;
  isActive: boolean;
};

const EMPTY: ServiceFormValues = {
  name: '',
  description: '',
  duration: '',
  price: '',
  isActive: true,
};

export function useServiceForm(initial?: Partial<ServiceFormValues>) {
  const { t } = useI18n();
  const [name, setName] = useState(initial?.name ?? EMPTY.name);
  const [description, setDescription] = useState(initial?.description ?? EMPTY.description);
  const [duration, setDuration] = useState(initial?.duration ?? EMPTY.duration);
  const [price, setPrice] = useState(initial?.price ?? EMPTY.price);
  const [isActive, setIsActive] = useState(initial?.isActive ?? EMPTY.isActive);
  const [error, setError] = useState<string | null>(null);

  const reset = useCallback(() => {
    setName(EMPTY.name);
    setDescription(EMPTY.description);
    setDuration(EMPTY.duration);
    setPrice(EMPTY.price);
    setIsActive(EMPTY.isActive);
    setError(null);
  }, []);

  const buildPayload = useCallback((): ServicePayload | null => {
    if (!name.trim()) {
      setError(t('form.errName'));
      return null;
    }
    const dur = Number(duration);
    if (!Number.isInteger(dur) || dur < 5) {
      setError(t('form.errDuration'));
      return null;
    }
    const pr = Number(price);
    if (Number.isNaN(pr) || pr < 0) {
      setError(t('form.errPrice'));
      return null;
    }
    setError(null);
    return {
      name: name.trim(),
      description: description.trim() || null,
      duration_minutes: dur,
      price: pr,
      is_active: isActive,
    };
  }, [name, description, duration, price, isActive, t]);

  return {
    values: { name, description, duration, price, isActive },
    set: {
      name: setName,
      description: setDescription,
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
