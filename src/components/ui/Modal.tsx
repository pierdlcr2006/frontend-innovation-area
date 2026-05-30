import * as React from "react"
import * as DialogPrimitive from "@radix-ui/react-dialog"
import { useGSAP } from "@gsap/react"
import { X } from "lucide-react"
import { gsap } from "../../lib/gsapConfig"
import { cn } from "../../lib/utils"
import { useUIStore } from "../../store/useUIStore"

const Modal = DialogPrimitive.Root

const ModalTrigger = DialogPrimitive.Trigger

const ModalPortal = DialogPrimitive.Portal

const ModalOverlay = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Overlay>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Overlay>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Overlay
    ref={ref}
    className={cn(
      "fixed inset-0 z-50 bg-[var(--surface-overlay)] opacity-0 backdrop-blur-md transition-opacity duration-200 data-[state=open]:opacity-100 data-[state=closed]:opacity-0 motion-reduce:opacity-100 motion-reduce:transition-none",
      className
    )}
    {...props}
  />
))
ModalOverlay.displayName = DialogPrimitive.Overlay.displayName

const ModalContent = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content>
>(({ className, children, ...props }, ref) => {
  const contentRef = React.useRef<React.ElementRef<typeof DialogPrimitive.Content> | null>(null)

  React.useImperativeHandle(ref, () => contentRef.current as React.ElementRef<typeof DialogPrimitive.Content>, [])

  useGSAP(() => {
    const content = contentRef.current

    if (!content) return

    const reducedMotion = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const shell = content.querySelector<HTMLElement>("[data-modal-shell]")
    const steps = Array.from(content.querySelectorAll<HTMLElement>("[data-modal-step]"))

    if (reducedMotion) {
      gsap.set([content, shell, ...steps].filter(Boolean), { autoAlpha: 1, y: 0, scale: 1, clearProps: "all" })
      return
    }

    gsap.set(content, { autoAlpha: 0, y: 12, scale: 0.985 })
    gsap.set(shell, { autoAlpha: 1 })
    gsap.set(steps, { autoAlpha: 0, y: 16, scale: 0.985 })

    const tl = gsap.timeline({ defaults: { ease: "power2.out" } })

    tl.to(content, {
      autoAlpha: 1,
      y: 0,
      scale: 1,
      duration: 0.22,
      clearProps: "opacity,visibility,transform",
    })

    if (steps.length > 0) {
      tl.to(
        steps,
        {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          duration: 0.3,
          stagger: 0.065,
          clearProps: "opacity,visibility,transform",
        },
        0.08
      )
    }

    if (steps.length === 0) {
      tl.set(content, { clearProps: "opacity,visibility,transform" })
    }

    return () => {
      tl.kill()
    }
  }, { scope: contentRef })

  // While an onboarding tour is active, Radix's DismissableLayer sees clicks on
  // the Joyride tooltip (which is outside the dialog in the DOM) as "outside"
  // clicks and closes the modal. Block those interactions when any tour is running.
  const isTourActive = useUIStore((s) => s.activeOnboardingTour !== null)

  const blockIfTourActive = (e: Event) => {
    if (isTourActive) e.preventDefault()
  }

  return (
    <ModalPortal>
      <ModalOverlay />
      <DialogPrimitive.Content
        ref={contentRef}
        className={cn(
          "fixed left-[50%] top-[50%] z-50 grid w-full max-w-lg translate-x-[-50%] translate-y-[-50%] gap-4 border border-[var(--border-default)] bg-[var(--surface-base)] p-6 shadow-[var(--shadow-modal)] sm:rounded-[var(--radius-xl)] md:max-w-2xl lg:max-w-4xl focus:outline-none max-h-[95vh] overflow-hidden flex flex-col will-change-opacity origin-top motion-reduce:opacity-100",
          className
        )}
        onInteractOutside={blockIfTourActive}
        onPointerDownOutside={blockIfTourActive}
        onEscapeKeyDown={blockIfTourActive}
        {...props}
      >
        <div
          data-modal-shell
          className="w-full h-full outline-none flex flex-col overflow-hidden"
        >
          {children}
        </div>
        <DialogPrimitive.Close className="absolute right-6 top-6 rounded-full p-2 text-[var(--text-muted)] opacity-70 ring-offset-[var(--surface-base)] transition-all hover:bg-[var(--surface-subtle)] hover:text-[var(--text-primary)] hover:opacity-100 focus:outline-none disabled:pointer-events-none data-[state=open]:bg-[var(--surface-subtle)] data-[state=open]:text-[var(--text-primary)]">
          <X className="h-5 w-5" />
          <span className="sr-only">Cerrar</span>
        </DialogPrimitive.Close>
      </DialogPrimitive.Content>
    </ModalPortal>
  )
})
ModalContent.displayName = DialogPrimitive.Content.displayName

const ModalHeader = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      "flex flex-col space-y-1.5 text-center sm:text-left",
      className
    )}
    {...props}
  />
)
ModalHeader.displayName = "ModalHeader"

const ModalTitle = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Title>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Title
    ref={ref}
    className={cn(
      "text-2xl font-bold leading-none tracking-tight text-[var(--text-primary)]",
      className
    )}
    {...props}
  />
))
ModalTitle.displayName = DialogPrimitive.Title.displayName

const ModalDescription = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Description>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Description>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Description
    ref={ref}
    className={cn("text-sm text-[var(--text-muted)]", className)}
    {...props}
  />
))
ModalDescription.displayName = DialogPrimitive.Description.displayName

export {
  Modal,
  ModalPortal,
  ModalOverlay,
  ModalTrigger,
  ModalContent,
  ModalHeader,
  ModalTitle,
  ModalDescription,
}
