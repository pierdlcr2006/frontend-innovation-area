import type { ChangeEvent, FormEvent } from 'react';
import { User, Mail, Phone, Camera } from 'lucide-react';
import { Card } from '../ui/Card';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';

export interface PersonalFormData {
  firstName: string;
  lastName: string;
  personalEmail: string;
  phone: string;
  photoUrl: string;
}

export interface PersonalFormErrors {
  firstName?: string;
  lastName?: string;
  personalEmail?: string;
  phone?: string;
  photoUrl?: string;
}

interface ProfilePersonalFormProps {
  data: PersonalFormData;
  errors: PersonalFormErrors;
  isSaving: boolean;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onSubmit: (event: FormEvent) => void;
}

const inputClass = 'h-[50px] rounded-xl text-sm focus:ring-[var(--color-brand-500)]/10';

/** Tarjeta con los datos personales editables del usuario. */
export function ProfilePersonalForm({ data, errors, isSaving, onChange, onSubmit }: ProfilePersonalFormProps) {
  return (
    <form onSubmit={onSubmit} className="h-full">
      <Card className="flex h-full flex-col gap-6 border border-[var(--border-subtle)] p-6 md:p-8">
        <div className="flex items-center gap-2 border-b border-[var(--border-subtle)] pb-3">
          <User size={20} className="text-[var(--color-brand-500)]" />
          <h3 className="text-sm font-black uppercase tracking-wider text-[var(--text-primary)] md:text-base">
            Información personal
          </h3>
        </div>

        <div className="grid flex-1 grid-cols-1 gap-6 md:grid-cols-2">
          <Input
            label="Nombres"
            name="firstName"
            value={data.firstName}
            onChange={onChange}
            error={errors.firstName}
            icon={<User size={18} className="opacity-60" />}
            className={inputClass}
          />
          <Input
            label="Apellidos"
            name="lastName"
            value={data.lastName}
            onChange={onChange}
            error={errors.lastName}
            icon={<User size={18} className="opacity-60" />}
            className={inputClass}
          />
          <Input
            label="Correo electrónico personal"
            name="personalEmail"
            type="email"
            placeholder="correo@ejemplo.com"
            value={data.personalEmail}
            onChange={onChange}
            error={errors.personalEmail}
            icon={<Mail size={18} className="opacity-60" />}
            className={inputClass}
          />
          <Input
            label="Teléfono / Celular"
            name="phone"
            type="tel"
            placeholder="+51 987 654 321"
            value={data.phone}
            onChange={onChange}
            error={errors.phone}
            icon={<Phone size={18} className="opacity-60" />}
            className={inputClass}
          />
          <div className="md:col-span-2">
            <Input
              label="URL del Avatar / Foto"
              name="photoUrl"
              placeholder="https://ejemplo.com/mi-foto.png"
              value={data.photoUrl}
              onChange={onChange}
              error={errors.photoUrl}
              icon={<Camera size={18} className="opacity-60" />}
              className={inputClass}
            />
          </div>
        </div>

        <div className="flex justify-end border-t border-[var(--border-subtle)] pt-4">
          <Button
            type="submit"
            variant="navy"
            disabled={isSaving}
            className="h-12 min-w-[180px] rounded-full px-8 text-xs font-bold uppercase tracking-wider shadow-md transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            {isSaving ? 'Guardando...' : 'Guardar cambios'}
          </Button>
        </div>
      </Card>
    </form>
  );
}
