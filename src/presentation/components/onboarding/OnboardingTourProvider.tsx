import {
  type MouseEventHandler,
  type ReactNode,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useLocation } from 'react-router-dom';
import { isMobile, isTablet } from 'react-device-detect';
import { useMediaQuery } from 'react-responsive';
import {
  ACTIONS, Joyride, EVENTS, STATUS,
  type BeaconRenderProps, type ButtonType, type EventData, type Step, type TooltipRenderProps,
} from 'react-joyride';
import { X } from 'lucide-react';
import { Button } from '../ui/Button';
import { useUIStore } from '@infrastructure/store/useUIStore';
import { getOnboardingTourByPath, onboardingTours } from '@presentation/mocks/onboardingTours';
import { gsap, useGSAP } from '@infrastructure/config/gsapConfig';

// ---------------------------------------------------------------------------
// Utilities
// ---------------------------------------------------------------------------

function token(name: string) {
  if (typeof window === 'undefined') return `var(${name})`;
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || `var(${name})`;
}

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function getText(value: ReactNode) {
  if (typeof value === 'string' || typeof value === 'number') return String(value);
  return '';
}

function getTargetSelector(step?: Step) {
  return typeof step?.target === 'string' ? step.target : null;
}

function isDetailModalStep(step?: Step) {
  return typeof step?.id === 'string' && step.id.endsWith('-detail-modal');
}

function queryTourTarget(selector: string | null) {
  if (!selector) return null;
  return document.querySelector<HTMLElement>(selector);
}

function waitForTourTarget(selector: string | null, timeout = 900) {
  return new Promise<HTMLElement | null>((resolve) => {
    const existing = queryTourTarget(selector);
    if (existing) { resolve(existing); return; }

    const startedAt = window.performance.now();
    let frame = 0;

    const check = () => {
      const target = queryTourTarget(selector);
      if (target) { resolve(target); return; }
      if (window.performance.now() - startedAt >= timeout) { resolve(null); return; }
      frame = window.requestAnimationFrame(check);
    };

    frame = window.requestAnimationFrame(check);
    window.setTimeout(() => {
      window.cancelAnimationFrame(frame);
      resolve(queryTourTarget(selector));
    }, timeout + 40);
  });
}

function getScrollContainer(target: HTMLElement) {
  if (typeof document === 'undefined') return null;

  let el: HTMLElement | null = target.parentElement;
  while (el) {
    const style = window.getComputedStyle(el);
    const overflowY = style.overflowY;
    const isScrollable = overflowY === 'auto' || overflowY === 'scroll';

    if (isScrollable && el.scrollHeight > el.clientHeight + 1) {
      return el;
    }
    el = el.parentElement;
  }

  return document.querySelector('[data-app-scroll]') as HTMLElement || null;
}

/**
 * Scrolls a target element into view using GSAP for precise control.
 * If the target is the matrix (which is large), it scrolls down to the bottom,
 * pauses briefly, and then scrolls back to the top of the matrix.
 */
function scrollTargetIntoView(target: HTMLElement, isMatrix = false, placement?: string) {
  const container = getScrollContainer(target);

  if (prefersReducedMotion()) {
    target.scrollIntoView({ block: 'center', inline: 'nearest' });
    return Promise.resolve();
  }

  if (!container) {
    target.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
    return new Promise<void>((resolve) => window.setTimeout(resolve, 380));
  }

  const targetRect = target.getBoundingClientRect();
  const containerRect = container.getBoundingClientRect();
  const targetTop = container.scrollTop + (targetRect.top - containerRect.top);
  const containerHeight = container.clientHeight;

  if (isMatrix) {
    const targetBottom = container.scrollTop + (targetRect.bottom - containerRect.top);
    // Scroll so the bottom of the matrix is visible at the bottom of the container
    const scrollToBottom = Math.max(0, targetBottom - containerHeight + 40);
    // Scroll back so the top of the matrix is aligned near the top of the container (with 240px padding for top tooltip)
    const scrollToTop = Math.max(0, targetTop - 240);

    const scrollObj = { y: container.scrollTop };
    const tl = gsap.timeline({
      onUpdate: () => {
        container.scrollTop = scrollObj.y;
      }
    });

    tl.to(scrollObj, {
      y: scrollToBottom,
      duration: 1.8,
      ease: 'power1.inOut'
    });

    tl.to({}, { duration: 0.4 });

    tl.to(scrollObj, {
      y: scrollToTop,
      duration: 1.5,
      ease: 'power2.inOut'
    });

    return new Promise<void>((resolve) => {
      tl.eventCallback('onComplete', () => {
        tl.kill();
        resolve();
      });
    });
  }

  // Normal step scroll
  let scrollTo: number;
  if (placement === 'top') {
    // If tooltip is on top, make sure the top of the target is 240px below the container top
    // so the tooltip (typically ~160px height + spacing) is fully visible without clipping
    scrollTo = Math.max(0, targetTop - 240);
  } else if (placement === 'right' || placement === 'left') {
    // Lateral tooltips need vertical centering; otherwise Popper can flip them
    // above a large modal and the card may be clipped by the viewport.
    const targetCenter = targetTop - (containerHeight / 2) + (targetRect.height / 2);
    scrollTo = Math.max(0, targetCenter);
  } else {
    // Center target inside the scrollable container
    const targetCenter = targetTop - (containerHeight / 2) + (targetRect.height / 2);
    scrollTo = Math.max(0, targetCenter);
  }

  const scrollObj = { y: container.scrollTop };
  return new Promise<void>((resolve) => {
    gsap.to(scrollObj, {
      y: scrollTo,
      duration: 0.8,
      ease: 'power2.out',
      onUpdate: () => {
        container.scrollTop = scrollObj.y;
      },
      onComplete: () => {
        resolve();
      }
    });
  });
}

function isUserFormStep(step?: Step) {
  return typeof step?.id === 'string' && step.id.startsWith('admin-users-form-');
}

function dispatchAdminUsersModal(open: boolean) {
  window.dispatchEvent(
    new CustomEvent(
      open ? 'cdi:onboarding:admin-users-open-create' : 'cdi:onboarding:admin-users-close-create',
    ),
  );
}

function isProjectFormStep(step?: Step) {
  return typeof step?.id === 'string' && step.id.startsWith('admin-projects-form-');
}

function dispatchAdminProjectsModal(open: boolean) {
  window.dispatchEvent(
    new CustomEvent(
      open ? 'cdi:onboarding:admin-projects-open-create' : 'cdi:onboarding:admin-projects-close-create',
    ),
  );
}

// ---------------------------------------------------------------------------
// Beacon
// ---------------------------------------------------------------------------

function CdiBeacon({ index }: BeaconRenderProps) {
  return (
    <span
      aria-hidden="true"
      className="relative flex size-5 items-center justify-center rounded-full bg-[var(--color-accent-500)] shadow-[0_0_0_8px_color-mix(in_srgb,var(--color-accent-500)_14%,transparent)]"
    >
      <span className="absolute size-5 rounded-full bg-[var(--color-accent-500)] opacity-30 motion-safe:animate-ping" />
      <span className="relative size-2 rounded-full bg-[var(--text-inverse)]" />
      <span className="sr-only">Paso {index + 1}</span>
    </span>
  );
}

// ---------------------------------------------------------------------------
// Tooltip
// ---------------------------------------------------------------------------

function CdiTooltip({
  backProps,
  closeProps,
  index,
  isLastStep,
  primaryProps,
  size,
  skipProps,
  step,
  tooltipProps,
}: TooltipRenderProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLParagraphElement>(null);
  const body = getText(step.content);
  const title = getText(step.title);
  const isCompactDetail = isDetailModalStep(step);

  useGSAP(() => {
    if (!textRef.current) return;
    if (prefersReducedMotion() || !body) { textRef.current.textContent = body; return; }
    gsap.set(textRef.current, { text: '' });
    gsap.to(textRef.current, {
      duration: Math.min(2.4, Math.max(1.1, body.length * 0.018)),
      ease: 'none',
      text: body,
    });
  }, { scope: containerRef, dependencies: [body, index], revertOnUpdate: true });

  const backClick    = backProps.onClick    as MouseEventHandler<HTMLButtonElement>;
  const closeClick   = closeProps.onClick   as MouseEventHandler<HTMLButtonElement>;
  const primaryClick = primaryProps.onClick as MouseEventHandler<HTMLButtonElement>;
  const skipClick    = skipProps.onClick    as MouseEventHandler<HTMLButtonElement>;

  return (
    <div
      ref={containerRef}
      {...tooltipProps}
      // Ensure this element and all its descendants always receive pointer events.
      // This overrides any parent-level pointer-events rule that could be set by
      // browser extensions or other CSS — without relying on class names.
      style={{ pointerEvents: 'auto', touchAction: 'auto', userSelect: 'none' }}
      className={`${isCompactDetail ? 'max-w-[min(76vw,260px)]' : 'max-w-[min(88vw,340px)]'} overflow-hidden rounded-[var(--radius-xl)] border border-[color-mix(in_srgb,var(--color-accent-400)_36%,transparent)] bg-[var(--color-brand-500)] text-[var(--text-inverse)] shadow-[var(--shadow-elevated)]`}
    >
      <div className={`flex items-start justify-between border-b border-[color-mix(in_srgb,var(--text-inverse)_14%,transparent)] ${isCompactDetail ? 'gap-[var(--space-2)] p-[var(--space-3)]' : 'gap-[var(--space-4)] p-[var(--space-4)]'}`}>
        <div>
          <p className="text-[10px] font-black uppercase tracking-[var(--tracking-label)] text-[var(--color-accent-400)]">
            Guía interactiva
          </p>
          {title && (
            <h3 className={`mt-[var(--space-1)] font-black leading-tight text-[var(--text-inverse)] ${isCompactDetail ? 'text-[length:var(--text-base)]' : 'text-[length:var(--text-lg)]'}`}>
              {title}
            </h3>
          )}
        </div>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          aria-label={closeProps['aria-label']}
          title={closeProps.title}
          onClick={closeClick}
          style={{ pointerEvents: 'auto' }}
          className={`${isCompactDetail ? 'size-8' : 'size-9'} shrink-0 rounded-full p-0 text-[var(--text-inverse)] hover:bg-[color-mix(in_srgb,var(--text-inverse)_12%,transparent)]`}
        >
          <X size={16} aria-hidden="true" />
        </Button>
      </div>

      <div className={isCompactDetail ? 'p-[var(--space-3)]' : 'p-[var(--space-4)]'}>
        <p
          ref={textRef}
          className={`${isCompactDetail ? 'min-h-[44px] text-[length:var(--text-xs)] leading-5' : 'min-h-[56px] text-[length:var(--text-sm)] leading-6'} font-semibold text-[color-mix(in_srgb,var(--text-inverse)_88%,transparent)]`}
        />
        <div className={`${isCompactDetail ? 'mt-[var(--space-3)] flex flex-col items-stretch gap-[var(--space-2)]' : 'mt-[var(--space-4)] flex items-center justify-between gap-[var(--space-3)]'}`}>
          <span className="rounded-full bg-[color-mix(in_srgb,var(--text-inverse)_10%,transparent)] px-[var(--space-3)] py-[var(--space-1)] text-[10px] font-black uppercase tracking-[var(--tracking-label)] text-[var(--color-accent-400)]">
            {index + 1}/{size}
          </span>
          <div className={`${isCompactDetail ? 'flex flex-wrap items-center justify-end gap-[var(--space-1)]' : 'flex items-center gap-[var(--space-2)]'}`}>
            {index > 0 && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                aria-label={backProps['aria-label']}
                title={backProps.title}
                onClick={backClick}
                style={{ pointerEvents: 'auto' }}
                className={`${isCompactDetail ? 'h-9 px-[var(--space-2)]' : 'h-10 px-[var(--space-3)]'} rounded-full text-[length:var(--text-xs)] text-[var(--text-inverse)] hover:bg-[color-mix(in_srgb,var(--text-inverse)_12%,transparent)]`}
              >
                Atrás
              </Button>
            )}
            {!isLastStep && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                aria-label={skipProps['aria-label']}
                title={skipProps.title}
                onClick={skipClick}
                style={{ pointerEvents: 'auto' }}
                className={`${isCompactDetail ? 'h-9 px-[var(--space-2)]' : 'h-10 px-[var(--space-3)]'} rounded-full text-[length:var(--text-xs)] text-[color-mix(in_srgb,var(--text-inverse)_76%,transparent)] hover:bg-[color-mix(in_srgb,var(--text-inverse)_12%,transparent)]`}
              >
                Omitir
              </Button>
            )}
            <Button
              type="button"
              variant="primary"
              size="sm"
              aria-label={primaryProps['aria-label']}
              title={primaryProps.title}
              onClick={primaryClick}
              style={{ pointerEvents: 'auto' }}
              className={`${isCompactDetail ? 'h-9 px-[var(--space-3)]' : 'h-10 px-[var(--space-4)]'} rounded-full text-[length:var(--text-xs)] shadow-[var(--shadow-xs)]`}
            >
              {isLastStep ? 'Finalizar' : 'Siguiente'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Provider
// ---------------------------------------------------------------------------

// Z-index layers:
//   9998 → transparent click-blocker div (blocks background interaction)
//   10000 → Joyride overlay (semi-transparent dark backdrop + spotlight hole)
//   10001+ → Joyride tooltip (our CdiTooltip — always receives pointer events)
//
// By placing the blocker BELOW Joyride, the tooltip buttons are never affected
// by any pointer-event CSS or DOM structure trick. They simply sit on top.
const BLOCKER_Z = 9998;
const JOYRIDE_Z = 10000;

export function OnboardingTourProvider() {
  const location   = useLocation();
  const isCompact  = useMediaQuery({ query: '(max-width: 1023px)' }) || isMobile || isTablet;

  const activeTourKey  = useUIStore((s) => s.activeOnboardingTour);
  const completedTours = useUIStore((s) => s.completedOnboardingTours);
  const replayToken    = useUIStore((s) => s.onboardingReplayToken);
  const startTour      = useUIStore((s) => s.startOnboardingTour);
  const completeTour   = useUIStore((s) => s.completeOnboardingTour);
  const stopTour       = useUIStore((s) => s.stopOnboardingTour);

  const routeTour  = getOnboardingTourByPath(location.pathname);
  const activeTour = activeTourKey
    ? onboardingTours[activeTourKey as keyof typeof onboardingTours]
    : null;
  const rawSteps = useMemo(() => activeTour?.steps ?? [], [activeTour]);

  const [stepIndex,       setStepIndex]       = useState(0);
  const [stepReady,       setStepReady]       = useState(false);
  const [isPreparingStep, setIsPreparingStep] = useState(false);

  const currentStep = rawSteps[stepIndex];

  // Tour runs only when a step has been scrolled into view and is ready.
  const shouldRun = Boolean(
    activeTour &&
    activeTour.key === routeTour?.key &&
    stepReady &&
    !isPreparingStep &&
    currentStep,
  );

  // ---------------------------------------------------------------------------
  // Scroll lock
  // While any tour is running, block the user from manually scrolling.
  // Programmatic scroll (GSAP updating container.scrollTop) remains allowed.
  useEffect(() => {
    if (!activeTourKey) return undefined;

    const blockWheel = (e: WheelEvent)     => { e.preventDefault(); };
    const blockTouch = (e: TouchEvent)     => { e.preventDefault(); };

    window.addEventListener('wheel',     blockWheel, { capture: true, passive: false });
    window.addEventListener('touchmove', blockTouch, { capture: true, passive: false });

    return () => {
      window.removeEventListener('wheel',     blockWheel, { capture: true });
      window.removeEventListener('touchmove', blockTouch, { capture: true });
    };
  }, [activeTourKey]);

  // ---------------------------------------------------------------------------
  // Joyride options
  // ---------------------------------------------------------------------------
  const options = useMemo(() => ({
    arrowColor:         token('--color-brand-500'),
    backgroundColor:    token('--color-brand-500'),
    beaconSize:         24,
    buttons:            ['back', 'close', 'primary', 'skip'] satisfies ButtonType[],
    closeButtonAction:  'skip'  as const,
    dismissKeyAction:   'close' as const,
    overlayClickAction: false   as const,
    overlayColor:       'color-mix(in srgb, var(--color-brand-500) 38%, transparent)',
    primaryColor:       token('--color-accent-500'),
    scrollDuration:     0,           // tour handles scrolling; Joyride must not scroll
    scrollOffset:       isCompact ? 96 : 72,
    showProgress:       true,
    spotlightPadding:   isCompact ? 8 : 12,
    spotlightRadius:    18,
    targetWaitTimeout:  4000,
    textColor:          token('--text-inverse'),
    width:              isCompact ? 'min(92vw, 320px)' : 340,
    zIndex:             JOYRIDE_Z,
  }), [isCompact]);

  // ---------------------------------------------------------------------------
  // Steps — skipScroll so Joyride never auto-scrolls
  // ---------------------------------------------------------------------------
  const steps = useMemo(
    () => rawSteps.map((step) => ({ ...step, skipScroll: true })),
    [rawSteps],
  );

  // ---------------------------------------------------------------------------
  // Auto-start tour on matching route
  // ---------------------------------------------------------------------------
  useEffect(() => {
    if (!routeTour) {
      if (activeTourKey) stopTour();
      return undefined;
    }
    if (activeTourKey && activeTourKey !== routeTour.key) {
      stopTour();
      return undefined;
    }
    if (completedTours.includes(routeTour.key)) return undefined;
    const timer = window.setTimeout(() => startTour(routeTour.key), 650);
    return () => window.clearTimeout(timer);
  }, [activeTourKey, completedTours, routeTour, startTour, stopTour]);

  // Reset when tour changes or replays
  useEffect(() => {
    setStepIndex(0);
    setStepReady(false);
    setIsPreparingStep(false);
  }, [activeTour?.key, replayToken]);

  // ---------------------------------------------------------------------------
  // Step preparation
  // shouldRun=false during preparation → scroll lock is OFF → we CAN scroll.
  // ---------------------------------------------------------------------------
  useEffect(() => {
    if (!activeTour || activeTour.key !== routeTour?.key || !currentStep) {
      setStepReady(false);
      setIsPreparingStep(false);
      return undefined;
    }

    let cancelled = false;

    const prepare = async () => {
      setIsPreparingStep(true);
      setStepReady(false);

      if (activeTour.key === 'admin.users') {
        if (currentStep?.id === 'admin-users-detail-modal') {
          window.dispatchEvent(new CustomEvent('cdi:onboarding:admin-users-open-detail'));
        } else if (currentStep?.id === 'admin-users-edit-form') {
          window.dispatchEvent(new CustomEvent('cdi:onboarding:admin-users-open-edit'));
        } else if (isUserFormStep(currentStep)) {
          dispatchAdminUsersModal(true);
        }
      } else if (activeTour.key === 'admin.projects') {
        if (currentStep?.id === 'admin-projects-detail-modal') {
          window.dispatchEvent(new CustomEvent('cdi:onboarding:admin-projects-open-detail'));
        } else if (currentStep?.id === 'admin-projects-edit-form') {
          window.dispatchEvent(new CustomEvent('cdi:onboarding:admin-projects-open-edit'));
        } else if (isProjectFormStep(currentStep)) {
          dispatchAdminProjectsModal(true);
        }
      } else if (activeTour.key === 'admin.roadmap' && currentStep?.id === 'admin-roadmap-gantt') {
        window.dispatchEvent(new CustomEvent('cdi:onboarding:roadmap-select-first-project'));
      } else if (activeTour.key === 'admin.documents' && currentStep?.id === 'admin-documents-list') {
        window.dispatchEvent(new CustomEvent('cdi:onboarding:documents-select-first-project'));
      }

      const timeout = (
        isUserFormStep(currentStep) ||
        isProjectFormStep(currentStep) ||
        currentStep?.id === 'admin-users-detail-modal' ||
        currentStep?.id === 'admin-users-edit-form' ||
        currentStep?.id === 'admin-projects-detail-modal' ||
        currentStep?.id === 'admin-projects-edit-form' ||
        currentStep?.id === 'admin-roadmap-gantt' ||
        currentStep?.id === 'admin-documents-list'
      ) ? 2200 : 900;
      const target  = await waitForTourTarget(getTargetSelector(currentStep), timeout);

      if (cancelled) return;

      if (target) {
        // Scroll every step into view — the user cannot scroll during the tour.
        const isMatrix = currentStep?.id === 'admin-access-matrix';
        await scrollTargetIntoView(target, isMatrix, currentStep?.placement);
        if (cancelled) return;

        // Brief settling pause so the browser finishes smooth scroll
        // If the step is inside a modal or opens a modal, wait longer to let the modal mount and animate fully.
        const isModalStep =
          currentStep?.id?.includes('modal') ||
          currentStep?.id?.includes('form') ||
          isUserFormStep(currentStep) ||
          isProjectFormStep(currentStep);
        const settlingDelay = isModalStep ? 500 : 100;
        await new Promise<void>((r) => window.setTimeout(r, settlingDelay));
        if (cancelled) return;

        setStepReady(true);
        setIsPreparingStep(false);
        return;
      }

      // Target not found → skip or finish
      if (stepIndex < rawSteps.length - 1) {
        setStepIndex((i) => i + 1);
        return;
      }
      completeTour(activeTour.key);
      setIsPreparingStep(false);
    };

    prepare();
    return () => { cancelled = true; };
  }, [activeTour, completeTour, currentStep, rawSteps.length, routeTour?.key, stepIndex]);

  // ---------------------------------------------------------------------------
  // Event handler
  // ---------------------------------------------------------------------------
  const handleEvent = (data: EventData) => {
    if (!activeTour) return;

    if (data.type === EVENTS.STEP_AFTER) {
      const nextIndex = data.action === ACTIONS.PREV ? data.index - 1 : data.index + 1;

      if (activeTour.key === 'admin.users') {
        if (currentStep?.id === 'admin-users-detail-modal') {
          window.dispatchEvent(new CustomEvent('cdi:onboarding:admin-users-close-detail'));
        }
        if (currentStep?.id === 'admin-users-edit-form') {
          window.dispatchEvent(new CustomEvent('cdi:onboarding:admin-users-close-edit'));
        }
        if (data.action === ACTIONS.PREV && currentStep?.id === 'admin-users-form-identity') {
          dispatchAdminUsersModal(false);
        }
      }
      if (activeTour.key === 'admin.projects') {
        if (currentStep?.id === 'admin-projects-detail-modal') {
          window.dispatchEvent(new CustomEvent('cdi:onboarding:admin-projects-close-detail'));
        }
        if (currentStep?.id === 'admin-projects-edit-form') {
          window.dispatchEvent(new CustomEvent('cdi:onboarding:admin-projects-close-edit'));
        }
        if (data.action === ACTIONS.PREV && currentStep?.id === 'admin-projects-form-identity') {
          dispatchAdminProjectsModal(false);
        }
      }

      if (nextIndex < 0)                  { setStepIndex(0); return; }
      if (nextIndex >= rawSteps.length)   {
        if (activeTour.key === 'admin.users') {
          dispatchAdminUsersModal(false);
          window.dispatchEvent(new CustomEvent('cdi:onboarding:admin-users-close-detail'));
          window.dispatchEvent(new CustomEvent('cdi:onboarding:admin-users-close-edit'));
        }
        if (activeTour.key === 'admin.projects') {
          dispatchAdminProjectsModal(false);
          window.dispatchEvent(new CustomEvent('cdi:onboarding:admin-projects-close-detail'));
          window.dispatchEvent(new CustomEvent('cdi:onboarding:admin-projects-close-edit'));
        }
        if (activeTour.key === 'admin.roadmap') {
          window.dispatchEvent(new CustomEvent('cdi:onboarding:roadmap-clear-selection'));
        }
        if (activeTour.key === 'admin.documents') {
          window.dispatchEvent(new CustomEvent('cdi:onboarding:documents-clear-selection'));
        }
        completeTour(activeTour.key);
        return;
      }

      setStepReady(false);     // triggers scroll + preparation for the next step
      setStepIndex(nextIndex);
      return;
    }

    if (
      data.type === EVENTS.TOUR_END &&
      (data.status === STATUS.FINISHED || data.status === STATUS.SKIPPED)
    ) {
      if (activeTour.key === 'admin.users') {
        dispatchAdminUsersModal(false);
        window.dispatchEvent(new CustomEvent('cdi:onboarding:admin-users-close-detail'));
        window.dispatchEvent(new CustomEvent('cdi:onboarding:admin-users-close-edit'));
      }
      if (activeTour.key === 'admin.projects') {
        dispatchAdminProjectsModal(false);
        window.dispatchEvent(new CustomEvent('cdi:onboarding:admin-projects-close-detail'));
        window.dispatchEvent(new CustomEvent('cdi:onboarding:admin-projects-close-edit'));
      }
      if (activeTour.key === 'admin.roadmap') {
        window.dispatchEvent(new CustomEvent('cdi:onboarding:roadmap-clear-selection'));
      }
      if (activeTour.key === 'admin.documents') {
        window.dispatchEvent(new CustomEvent('cdi:onboarding:documents-clear-selection'));
      }
      completeTour(activeTour.key);
    }
  };

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------
  return (
    <>
      {/*
        Transparent click-blocker at z-index BLOCKER_Z (9998).
        Sits BELOW the Joyride overlay (10000) and tooltip (10001+).

        Purpose:
        - Blocks accidental clicks on page content visible through the spotlight.
        - Does NOT use CSS pointer-events tricks on the tooltip, so buttons
          inside CdiTooltip always work — they are at a higher z-index and
          receive native pointer events without interference.

        Scroll is blocked separately via window wheel/touchmove listeners above.
      */}
      {shouldRun && (
        <div
          aria-hidden="true"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: BLOCKER_Z,
            background: 'transparent',
            cursor: 'default',
            pointerEvents: 'all',
          }}
        />
      )}

      {/* Keep the spotlight path non-interactive */}
      {shouldRun && (
        <style>
          {'.react-joyride__spotlight path { pointer-events: none !important; }'}
        </style>
      )}

      <Joyride
        key={`${activeTour?.key ?? 'idle'}-${replayToken}`}
        continuous
        run={shouldRun}
        stepIndex={stepIndex}
        steps={steps}
        options={options}
        beaconComponent={CdiBeacon}
        loaderComponent={null}
        tooltipComponent={CdiTooltip}
        locale={{
          back:             'Atrás',
          close:            'Cerrar',
          last:             'Finalizar',
          next:             'Siguiente',
          nextWithProgress: 'Siguiente',
          open:             'Abrir guía',
          skip:             'Omitir',
        }}
        onEvent={handleEvent}
      />
    </>
  );
}
