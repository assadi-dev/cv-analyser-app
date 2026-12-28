"use client"

import {
  CircleCheckIcon,
  InfoIcon,
  OctagonXIcon,
  TriangleAlertIcon,
} from "lucide-react"
import { Toaster as Sonner, type ToasterProps } from "sonner"
import { RingSpinner } from "@/components/loading-ui/ring-spinner"

/**
 * Sonner in the app's colours. `richColors` is left out on purpose: it paints
 * the toasts with Sonner's own palette. The status shows in the icon instead,
 * and the text keeps the contrast of regular body copy.
 */
export function Toaster(props: ToasterProps) {
  return (
    <Sonner
      className="font-sans! [--width:27rem]!"
      icons={{
        success: <CircleCheckIcon className="size-4.5 text-success-text" />,
        info: <InfoIcon className="size-4.5 text-info-text" />,
        warning: <TriangleAlertIcon className="size-4.5 text-warning-text" />,
        error: <OctagonXIcon className="size-4.5 text-danger-text" />,
        loading: <RingSpinner className="size-4.5 text-primary" />,
      }}
      toastOptions={{
        classNames: {
          toast:
            "rounded-xl! border-border! bg-popover! text-popover-foreground! shadow-lg!",
          description: "text-muted-foreground!",
        },
      }}
      {...props}
    />
  )
}
