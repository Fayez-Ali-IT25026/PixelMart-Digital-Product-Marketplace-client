"use client"

import {
  Suspense,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react"

import Link from "next/link"
import { useSearchParams } from "next/navigation"

import {
  CheckCircle2,
  Clock3,
  CreditCard,
  Loader2,
  ShieldAlert,
  type LucideIcon,
} from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { clearCart } from "@/lib/api/cart"
import { fetchCheckoutStatus } from "@/lib/api/checkout"
import type { ApiCheckoutStatus } from "@/lib/api/client"
import { authClient } from "@/lib/auth/auth-client"
import { cn, formatDate } from "@/lib/utils"

const POLL_INTERVAL_MS = 4000
const MAX_ATTEMPTS = 15 // about one minute
const SESSION_ID_PATTERN = /^cs_[A-Za-z0-9_]+$/

type Phase =
  | "checking"
  | "pending"
  | "paid"
  | "timeout"
  | "not-found"
  | "error"

function StateCard({
  icon: Icon,
  title,
  description,
  tone = "default",
  children,
}: {
  icon: LucideIcon
  title: string
  description: ReactNode
  tone?: "default" | "success" | "warning" | "danger"
  children?: ReactNode
}) {
  const tones = {
    default: "bg-muted text-muted-foreground",
    success: "bg-emerald-500/10 text-emerald-600",
    warning: "bg-amber-500/10 text-amber-600",
    danger: "bg-destructive/10 text-destructive",
  }

  return (
    <div className="w-full max-w-lg rounded-3xl border border-border/70 bg-card p-6 text-center sm:p-8">
      <span
        className={cn(
          "mx-auto flex size-12 items-center justify-center rounded-2xl",
          tones[tone]
        )}
      >
        <Icon className="size-5" />
      </span>
      <h1 className="mt-5 font-heading text-2xl font-semibold tracking-tight text-ink">
        {title}
      </h1>
      <div className="mt-2 text-sm leading-relaxed text-muted-foreground">
        {description}
      </div>
      {children ? (
        <div className="mt-6 flex flex-wrap justify-center gap-2">{children}</div>
      ) : null}
    </div>
  )
}

function PaymentSuccessContent() {
  const searchParams = useSearchParams()
  const sessionId = searchParams.get("session_id") ?? ""
  const isValidSessionId = SESSION_ID_PATTERN.test(sessionId)
  const currentPath = `/payment/success?session_id=${encodeURIComponent(sessionId)}`

  const { data: session, isPending } = authClient.useSession()
  const userId = session?.user?.id

  const [phase, setPhase] = useState<Phase>("checking")
  const [status, setStatus] = useState<ApiCheckoutStatus | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [retryKey, setRetryKey] = useState(0)
  const clearedCart = useRef(false)

  useEffect(() => {
    if (isPending || !userId || !isValidSessionId) return

    let cancelled = false
    let timer: number | undefined

    async function check(attempt: number) {
      try {
        const result = await fetchCheckoutStatus(sessionId)
        if (cancelled) return

        if (!result) {
          setPhase("not-found")
          return
        }

        setStatus(result)
        if (result.status === "paid") {
          setPhase("paid")
          return
        }

        setPhase("pending")
        if (attempt >= MAX_ATTEMPTS) {
          setPhase("timeout")
          return
        }
        timer = window.setTimeout(() => void check(attempt + 1), POLL_INTERVAL_MS)
      } catch (err) {
        if (cancelled) return
        setError(
          err instanceof Error ? err.message : "Couldn't check the payment status."
        )
        setPhase("error")
      }
    }

    void check(0)

    return () => {
      cancelled = true
      if (timer !== undefined) window.clearTimeout(timer)
    }
  }, [isPending, userId, isValidSessionId, sessionId, retryKey])

  // Clear the cart only once, and only after the backend says "paid".
  useEffect(() => {
    if (phase !== "paid" || clearedCart.current) return
    clearedCart.current = true
    void clearCart().catch(() => {
      // The payment is already confirmed; a stale cart can be cleared later.
    })
  }, [phase])

  function retry() {
    setPhase("checking")
    setError(null)
    setRetryKey((key) => key + 1)
  }

  if (!isValidSessionId) {
    return (
      <StateCard
        icon={ShieldAlert}
        title="Invalid payment link"
        description="This page needs a valid Stripe session id. If you completed a payment, open the link Stripe sent you."
        tone="danger"
      >
        <Link href="/products" className={cn(buttonVariants({ className: "rounded-full" }))}>
          Continue shopping
        </Link>
      </StateCard>
    )
  }

  if (isPending) {
    return <Skeleton className="h-64 w-full max-w-lg rounded-3xl" />
  }

  if (!userId) {
    return (
      <StateCard
        icon={CreditCard}
        title="Sign in to see your payment"
        description="Payment status is tied to your PIXELMART account."
      >
        <Link
          href={`/signin?redirect=${encodeURIComponent(currentPath)}`}
          className={cn(buttonVariants({ className: "rounded-full" }))}
        >
          Sign in
        </Link>
      </StateCard>
    )
  }

  if (phase === "paid") {
    return (
      <StateCard
        icon={CheckCircle2}
        title="Payment successful"
        description="Stripe confirmed your payment. Your purchase is complete and your cart has been cleared."
        tone="success"
      >
        <div className="mb-4 w-full rounded-xl border border-border/70 bg-muted/30 p-3 text-left text-xs text-muted-foreground">
          <p>
            Order:{" "}
            <span className="font-mono text-ink">
              {status?.orderId.slice(-8) ?? "—"}
            </span>
          </p>
          <p className="mt-1">Paid: {formatDate(status?.paidAt)}</p>
        </div>
        <Link href="/dashboard/buyer" className={cn(buttonVariants({ className: "rounded-full" }))}>
          Go to dashboard
        </Link>
        <Link
          href="/products"
          className={cn(buttonVariants({ variant: "outline", className: "rounded-full" }))}
        >
          Continue shopping
        </Link>
      </StateCard>
    )
  }

  if (phase === "pending") {
    return (
      <StateCard
        icon={Clock3}
        title="Waiting for payment confirmation"
        description="Stripe is still confirming your payment. This page checks again automatically - no need to refresh."
        tone="warning"
      >
        <span className="mb-4 flex items-center justify-center gap-2 text-xs text-muted-foreground">
          <Loader2 className="size-3.5 animate-spin" />
          Checking every few seconds…
        </span>
        <Link
          href="/products"
          className={cn(buttonVariants({ variant: "outline", className: "rounded-full" }))}
        >
          Keep shopping
        </Link>
      </StateCard>
    )
  }

  if (phase === "timeout") {
    return (
      <StateCard
        icon={Clock3}
        title="Payment still processing"
        description="We couldn't confirm the payment within a minute. If you completed it, Stripe will confirm it shortly - nothing is lost."
        tone="warning"
      >
        <Button onClick={retry} className="rounded-full">
          Check again
        </Button>
        <Link
          href="/dashboard/buyer"
          className={cn(buttonVariants({ variant: "outline", className: "rounded-full" }))}
        >
          Go to dashboard
        </Link>
      </StateCard>
    )
  }

  if (phase === "not-found") {
    return (
      <StateCard
        icon={ShieldAlert}
        title="Payment not found"
        description="We couldn't find an order for this payment session in your account. If you paid with a different account, sign in with that one."
        tone="danger"
      >
        <Link href="/dashboard/buyer" className={cn(buttonVariants({ className: "rounded-full" }))}>
          Go to dashboard
        </Link>
        <Link
          href="/products"
          className={cn(buttonVariants({ variant: "outline", className: "rounded-full" }))}
        >
          Continue shopping
        </Link>
      </StateCard>
    )
  }

  if (phase === "error") {
    return (
      <StateCard
        icon={ShieldAlert}
        title="Couldn't check the payment"
        description={error ?? "Please try again in a moment."}
        tone="danger"
      >
        <Button onClick={retry} className="rounded-full">
          Try again
        </Button>
        <Link
          href="/products"
          className={cn(buttonVariants({ variant: "outline", className: "rounded-full" }))}
        >
          Continue shopping
        </Link>
      </StateCard>
    )
  }

  return (
    <div className="flex w-full max-w-lg flex-col items-center gap-3 rounded-3xl border border-border/70 bg-card p-10 text-center">
      <Loader2 className="size-6 animate-spin text-muted-foreground" />
      <p className="text-sm font-medium text-ink">Checking your payment…</p>
      <p className="text-xs text-muted-foreground">
        We only confirm once Stripe tells us the payment is complete.
      </p>
    </div>
  )
}

export default function PaymentSuccessPage() {
  return (
    <main id="main" className="flex-1">
      <div className="shell flex min-h-[60vh] items-center justify-center py-12">
        <Suspense fallback={<Skeleton className="h-64 w-full max-w-lg rounded-3xl" />}>
          <PaymentSuccessContent />
        </Suspense>
      </div>
    </main>
  )
}
