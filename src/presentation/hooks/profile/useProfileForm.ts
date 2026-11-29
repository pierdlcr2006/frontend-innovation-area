import { type ChangeEvent, type FormEvent, useEffect, useState } from 'react';
import type { UserProfile } from '@domain';
import type { UpdateProfilePayload } from '@application/dtos';

type FormState = {
  firstName: string;
  lastName: string;
  personalEmail: string;
  phone: string;
  photoUrl: string;
  campusCode: string;
  careerCode: string;
  areaCode: string;
  userType: string;
};

type FormErrors = Partial<Record<'firstName' | 'lastName' | 'personalEmail' | 'phone' | 'photoUrl', string>>;

const EMPTY: FormState = {
  firstName: '', lastName: '', personalEmail: '', phone: '', photoUrl: '',
  campusCode: '', careerCode: '', areaCode: '', userType: 'STUDENT',
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(data: FormState): FormErrors {
  const errors: FormErrors = {};
  if (!data.firstName.trim()) errors.firstName = 'El nombre es obligatorio.';
  else if (data.firstName.length > 90) errors.firstName = 'El nombre no debe superar los 90 caracteres.';
  if (!data.lastName.trim()) errors.lastName = 'El apellido es obligatorio.';
  else if (data.lastName.length > 90) errors.lastName = 'El apellido no debe superar los 90 caracteres.';
  if (data.personalEmail.trim()) {
    if (!EMAIL_REGEX.test(data.personalEmail)) errors.personalEmail = 'Ingresa un correo electrónico válido.';
    else if (data.personalEmail.length > 180) errors.personalEmail = 'El correo no debe superar los 180 caracteres.';
  }
  if (data.phone && data.phone.length > 30) errors.phone = 'El teléfono no debe superar los 30 caracteres.';
  if (data.photoUrl && data.photoUrl.length > 500) errors.photoUrl = 'La URL de la foto no debe superar los 500 caracteres.';
  return errors;
}

/**
 * Encapsula el estado, la validación y el envío del formulario de perfil. La
 * persistencia se delega al caller (`onSave`); las notificaciones de éxito/error
 * las gestiona `useUserProfile`.
 */
export function useProfileForm(
  profile: UserProfile | null,
  onSave: (payload: UpdateProfilePayload) => Promise<unknown>,
  onDirty: () => void,
) {
  const [data, setData] = useState<FormState>(EMPTY);
  const [errors, setErrors] = useState<FormErrors>({});

  useEffect(() => {
    if (!profile) return;
    setData({
      firstName: profile.firstName || '',
      lastName: profile.lastName || '',
      personalEmail: profile.personalEmail || '',
      phone: profile.phone || '',
      photoUrl: profile.photoUrl || '',
      campusCode: profile.campusCode || '',
      careerCode: profile.careerCode || '',
      areaCode: profile.areaCode || '',
      userType: profile.userType || 'STUDENT',
    });
  }, [profile]);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setData((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof FormErrors]) setErrors((prev) => ({ ...prev, [name]: undefined }));
    onDirty();
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const nextErrors = validate(data);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    try {
      const photoUrl = data.photoUrl === profile?.photoUrl && /^\/(?![\/\\])/.test(data.photoUrl)
        ? new URL(data.photoUrl, window.location.origin).href
        : data.photoUrl;
      await onSave({
        firstName: data.firstName,
        lastName: data.lastName,
        personalEmail: data.personalEmail || null,
        phone: data.phone || null,
        photoUrl: photoUrl || null,
        campusCode: data.campusCode || null,
        careerCode: data.careerCode || null,
        areaCode: data.areaCode || null,
        userType: data.userType as never,
      });
    } finally {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return { data, errors, handleChange, handleSubmit };
}
