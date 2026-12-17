import { ShieldCheck } from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { getInitials } from "@/lib/utils"

type AdminProfileSummaryProps = {
  name?: string | null
  email?: string | null
  image?: string | null
}

/** Admin identity block shown at the top of the overview. */
export function AdminProfileSummary({ name, email, image }: AdminProfileSummaryProps) {
  const firstName = name?.split(" ")[0] || "there"

  return (
    <section
      aria-label="Admin profile"
      className="relative overflow-hidden rounded-2xl border border-border/70 bg-card p-5 sm:p-6"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -top-16 -right-16 size-48 rounded-full bg-brand/10 blur-3xl"
      />

      <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-4">
          <Avatar className="size-12">
            {image ? <AvatarImage src={image} alt="" /> : null}
            <AvatarFallback className="bg-ink text-sm font-semibold text-paper">
              {getInitials(name)}
            </AvatarFallback>
          </Avatar>

          <div className="min-w-0">
            <p className="text-[10px] font-semibold tracking-[0.18em] text-muted-foreground uppercase">
              Admin profile
            </p>
            <h1 className="mt-1 font-heading text-xl font-semibold tracking-[-0.03em] text-ink sm:text-2xl">
              Welcome back,{" "}
              <span className="font-display font-normal italic">{firstName}</span>
            </h1>
            {email ? (
              <p className="mt-0.5 truncate text-sm text-muted-foreground">{email}</p>
            ) : null}
          </div>
        </div>

        <Badge
          variant="outline"
          className="h-6 w-fit gap-1.5 rounded-full px-3 text-[10px] font-medium tracking-[0.12em] uppercase"
        >
          <ShieldCheck className="text-brand" />
          Administrator
        </Badge>
      </div>
    </section>
  )
}
