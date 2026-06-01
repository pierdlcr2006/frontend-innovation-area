import { HelpCircle } from 'lucide-react';
import { Button } from '../ui/Button';
import { useUIStore } from '@infrastructure/store/useUIStore';
import type { OnboardingTourKey } from '@presentation/mocks/onboardingTours';

type TourHelpButtonProps = {
  tourKey: OnboardingTourKey;
  label: string;
};

export function TourHelpButton({ tourKey, label }: TourHelpButtonProps) {
  const startOnboardingTour = useUIStore((state) => state.startOnboardingTour);

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      aria-label={label}
      title={label}
      onClick={() => startOnboardingTour(tourKey, true)}
      className="size-11 rounded-full border border-[var(--border-default)] bg-[var(--surface-base)] p-0 text-[var(--color-brand-500)] shadow-[var(--shadow-xs)] hover:bg-[var(--color-brand-100)]"
    >
      <HelpCircle size={18} aria-hidden="true" />
    </Button>
  );
}
