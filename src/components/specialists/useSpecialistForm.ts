import { useCallback, useState } from 'react';
import { useI18n } from '@/lib/i18n';
import type { SpecialistPayload } from '@/types/specialist';

type SpecialistFormValues = {
  name: string;
  title: string;
  phone: string;
  bio: string;
  photo: string;
  isActive: boolean;
  serviceIds: string[];
};

const EMPTY: SpecialistFormValues = {
  name: '',
  title: '',
  phone: '',
  bio: '',
  photo: '',
  isActive: true,
  serviceIds: [],
};

export function useSpecialistForm(initial?: Partial<SpecialistFormValues>) {
  const { t } = useI18n();
  const [name, setName] = useState(initial?.name ?? EMPTY.name);
  const [title, setTitle] = useState(initial?.title ?? EMPTY.title);
  const [phone, setPhone] = useState(initial?.phone ?? EMPTY.phone);
  const [bio, setBio] = useState(initial?.bio ?? EMPTY.bio);
  const [photo, setPhoto] = useState(initial?.photo ?? EMPTY.photo);
  const [isActive, setIsActive] = useState(initial?.isActive ?? EMPTY.isActive);
  const [serviceIds, setServiceIds] = useState<string[]>(initial?.serviceIds ?? EMPTY.serviceIds);
  const [error, setError] = useState<string | null>(null);

  const reset = useCallback(() => {
    setName(EMPTY.name);
    setTitle(EMPTY.title);
    setPhone(EMPTY.phone);
    setBio(EMPTY.bio);
    setPhoto(EMPTY.photo);
    setIsActive(EMPTY.isActive);
    setServiceIds(EMPTY.serviceIds);
    setError(null);
  }, []);

  const buildPayload = useCallback((): SpecialistPayload | null => {
    if (!name.trim()) {
      setError(t('specForm.errName'));
      return null;
    }
    if (!phone.trim()) {
      setError(t('specForm.errPhone'));
      return null;
    }
    const trimmedPhoto = photo.trim();
    const isRemotePhoto = /^https?:\/\//i.test(trimmedPhoto);
    const isUploadedPhoto = /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(trimmedPhoto);
    if (trimmedPhoto && !isRemotePhoto && !isUploadedPhoto) {
      setError(t('specForm.errPhoto'));
      return null;
    }
    setError(null);
    return {
      name: name.trim(),
      title: title.trim() || null,
      phone: phone.trim(),
      bio: bio.trim() || null,
      photo_url: trimmedPhoto || null,
      is_active: isActive,
      service_ids: serviceIds.map(Number),
    };
  }, [name, title, phone, bio, photo, isActive, serviceIds, t]);

  return {
    values: { name, title, phone, bio, photo, isActive, serviceIds },
    set: {
      name: setName,
      title: setTitle,
      phone: setPhone,
      bio: setBio,
      photo: setPhoto,
      isActive: setIsActive,
      serviceIds: setServiceIds,
    },
    error,
    setError,
    reset,
    buildPayload,
  };
}

export type SpecialistForm = ReturnType<typeof useSpecialistForm>;
