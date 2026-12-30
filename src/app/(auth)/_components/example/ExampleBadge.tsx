import { Badge } from "@/components/ui/Badge"
import { cn } from "@/lib/utils"

export function ExampleBadge({ className }: { className?: string }) {
  return <Badge variant="purple" className={cn("flex", className)}>Exemple</Badge>
}
