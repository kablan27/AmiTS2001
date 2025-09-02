
"use client"

import * as React from "react"
import * as DialogPrimitive from "@radix-ui/react-dialog"
import { X } from "lucide-react"
import { cn } from "@/lib/utils"

const AccessibleDialog = DialogPrimitive.Root

const AccessibleDialogTrigger = DialogPrimitive.Trigger

const AccessibleDialogPortal = ({ children, ...props }: DialogPrimitive.DialogPortalProps) => (
  <DialogPrimitive.Portal {...props}>
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {children}
    </div>
  </DialogPrimitive.Portal>
)

const AccessibleDialogOverlay = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Overlay>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Overlay>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Overlay
    ref={ref}
    className={cn(
      "fixed inset-0 z-50 bg-background/80 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
      className
    )}
    {...props}
  />
))
AccessibleDialogOverlay.displayName = DialogPrimitive.Overlay.displayName

const AccessibleDialogContent = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content>
>(({ className, children, ...props }, ref) => (
  <AccessibleDialogPortal>
    <AccessibleDialogOverlay />
    <DialogPrimitive.Content
      ref={ref}
      className={cn(
        "fixed left-[50%] top-[50%] z-50 grid w-full max-w-lg translate-x-[-50%] translate-y-[-50%] gap-4 border bg-background p-6 shadow-lg duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%] sm:rounded-lg",
        className
      )}
      // Corrections d'accessibilité
      aria-modal="true"
      role="dialog"
      onOpenAutoFocus={(e) => {
        // Gestion manuelle du focus pour éviter les conflits aria-hidden
        e.preventDefault();
        const timer = setTimeout(() => {
          const content = e.currentTarget as HTMLElement;
          if (content) {
            const firstFocusable = content.querySelector<HTMLElement>(
              'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"]):not([disabled])'
            );
            if (firstFocusable) {
              firstFocusable.focus();
            }
          }
        }, 50);
        
        return () => clearTimeout(timer);
      }}
      onEscapeKeyDown={(e) => {
        // Permettre la fermeture avec Escape
        if (!e.defaultPrevented) {
          props.onEscapeKeyDown?.(e);
        }
      }}
      {...props}
    >
      {children}
      <DialogPrimitive.Close className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground">
        <X className="h-4 w-4" />
        <span className="sr-only">Fermer la boîte de dialogue</span>
      </DialogPrimitive.Close>
    </DialogPrimitive.Content>
  </AccessibleDialogPortal>
))
AccessibleDialogContent.displayName = DialogPrimitive.Content.displayName

const AccessibleDialogHeader = ({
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
AccessibleDialogHeader.displayName = "AccessibleDialogHeader"

const AccessibleDialogFooter = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      "flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2",
      className
    )}
    {...props}
  />
)
AccessibleDialogFooter.displayName = "AccessibleDialogFooter"

const AccessibleDialogTitle = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Title>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Title
    ref={ref}
    className={cn(
      "text-lg font-semibold leading-none tracking-tight",
      className
    )}
    {...props}
  />
))
AccessibleDialogTitle.displayName = DialogPrimitive.Title.displayName

const AccessibleDialogDescription = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Description>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Description>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Description
    ref={ref}
    className={cn("text-sm text-muted-foreground", className)}
    {...props}
  />
))
AccessibleDialogDescription.displayName = DialogPrimitive.Description.displayName

const AccessibleDialogClose = DialogPrimitive.Close

export {
  AccessibleDialog,
  AccessibleDialogPortal,
  AccessibleDialogOverlay,
  AccessibleDialogClose,
  AccessibleDialogTrigger,
  AccessibleDialogContent,
  AccessibleDialogHeader,
  AccessibleDialogFooter,
  AccessibleDialogTitle,
  AccessibleDialogDescription,
}
