"use client"

import { useState } from "react"

import Link from "next/link"
import { useRouter } from "next/navigation"

import { LayoutDashboard, Loader2, LogOut } from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { buttonVariants } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { toast } from "@/components/ui/toast"
import { authClient } from "@/lib/auth/auth-client"
import { dashboardPathForRole } from "@/lib/auth/roles"
import { cn } from "@/lib/utils"

function initials(name?: string | null) {
  if (!name) return "PM"
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("")
}

function roleLabel(role?: string | null) {
  return (role ?? "buyer").charAt(0).toUpperCase() + (role ?? "buyer").slice(1)
}

function useSignOut() {
  const router = useRouter()
  const [signingOut, setSigningOut] = useState(false)

  async function signOut() {
    setSigningOut(true)
    const { error } = await authClient.signOut()
    setSigningOut(false)

    if (error) {
      toast.add({
        title: "Couldn't sign out",
        description: error.message ?? "Please try again.",
        type: "error",
      })
      return
    }

    toast.add({ title: "Signed out", description: "See you soon.", type: "success" })
    router.refresh()
  }

  return { signOut, signingOut }
}

/** Desktop account area: sign-in links, or the avatar popover when signed in. */
export function AccountMenu() {
  const { data: session, isPending } = authClient.useSession()
  const { signOut, signingOut } = useSignOut()
  const user = session?.user

  if (isPending) {
    return <span className="size-8 animate-pulse rounded-full bg-muted" aria-hidden />
  }

  if (!user) {
    return (
      <div className="hidden items-center gap-1.5 md:flex">
        <Link
          href="/signin"
          className={cn(buttonVariants({ variant: "ghost" }), "h-9 rounded-full px-3.5 text-sm")}
        >
          Sign in
        </Link>
        <Link href="/signup" className={cn(buttonVariants(), "h-9 rounded-full px-4 text-sm")}>
          Sign up
        </Link>
      </div>
    )
  }

  return (
    <Popover>
      <PopoverTrigger
        aria-label="Open account menu"
        className="rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <Avatar className="size-9">
          {user.image ? <AvatarImage src={user.image} alt="" /> : null}
          <AvatarFallback className="bg-ink text-[11px] font-semibold text-paper">
            {initials(user.name)}
          </AvatarFallback>
        </Avatar>
      </PopoverTrigger>

      <PopoverContent align="end" className="w-72 p-0">
        <div className="flex items-center gap-3 border-b p-4">
          <Avatar className="size-10">
            {user.image ? <AvatarImage src={user.image} alt="" /> : null}
            <AvatarFallback className="bg-ink text-xs font-semibold text-paper">
              {initials(user.name)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-ink">{user.name}</p>
            <p className="truncate text-xs text-muted-foreground">{user.email}</p>
          </div>
        </div>

        <div className="p-1.5">
          <Link
            href={dashboardPathForRole(user.role)}
            className="flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm text-ink transition-colors hover:bg-muted"
          >
            <LayoutDashboard className="size-4 text-muted-foreground" />
            Dashboard
            <span className="ml-auto rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
              {roleLabel(user.role)}
            </span>
          </Link>
          <button
            type="button"
            onClick={signOut}
            disabled={signingOut}
            className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-sm text-ink transition-colors hover:bg-muted disabled:opacity-60"
          >
            {signingOut ? (
              <Loader2 className="size-4 animate-spin text-muted-foreground" />
            ) : (
              <LogOut className="size-4 text-muted-foreground" />
            )}
            {signingOut ? "Signing out…" : "Sign out"}
          </button>
        </div>
      </PopoverContent>
    </Popover>
  )
}

/** Account block shown inside the mobile navigation sheet. */
export function MobileAccountCard() {
  const { data: session, isPending } = authClient.useSession()
  const { signOut, signingOut } = useSignOut()
  const user = session?.user

  if (isPending) {
    return <div className="h-32 animate-pulse rounded-2xl bg-muted" aria-hidden />
  }

  if (!user) {
    return (
      <div className="flex flex-col gap-2 rounded-2xl bg-muted p-4">
        <p className="text-sm font-medium">Members get more.</p>
        <p className="text-xs leading-relaxed text-muted-foreground">
          Sign in for free shipping, early drops and saved wishlists.
        </p>
        <div className="mt-2 flex gap-2">
          <Link href="/signin" className={cn(buttonVariants(), "h-9 flex-1 rounded-full")}>
            Sign in
          </Link>
          <Link
            href="/signup"
            className={cn(buttonVariants({ variant: "outline" }), "h-9 flex-1 rounded-full")}
          >
            Join free
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3 rounded-2xl bg-muted p-4">
      <div className="flex items-center gap-3">
        <Avatar className="size-10">
          {user.image ? <AvatarImage src={user.image} alt="" /> : null}
          <AvatarFallback className="bg-ink text-xs font-semibold text-paper">
            {initials(user.name)}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium">{user.name}</p>
          <p className="truncate text-xs text-muted-foreground">{user.email}</p>
        </div>
        <span className="ml-auto rounded-full border border-border bg-background px-2 py-0.5 text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
          {roleLabel(user.role)}
        </span>
      </div>
      <div className="flex gap-2">
        <Link
          href={dashboardPathForRole(user.role)}
          className={cn(buttonVariants({ variant: "outline" }), "h-9 flex-1 rounded-full")}
        >
          Dashboard
        </Link>
        <button
          type="button"
          onClick={signOut}
          disabled={signingOut}
          className={cn(buttonVariants({ variant: "ghost" }), "h-9 flex-1 rounded-full")}
        >
          {signingOut ? "Signing out…" : "Sign out"}
        </button>
      </div>
    </div>
  )
}
