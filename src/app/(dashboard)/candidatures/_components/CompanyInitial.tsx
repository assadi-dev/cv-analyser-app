import { cn } from "@/lib/utils"

/** The first letter of the company, in place of a logo. */
export function CompanyInitial({ name, className }: { name: string; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-10 shrink-0 items-center justify-center rounded-[13px] bg-secondary font-heading text-lg font-bold text-secondary-foreground",
        className,
      )}
    >
      {[...name.trim()][0]?.toUpperCase()}
    </span>
  )
}
