"use client"

import { Suspense, useEffect, useRef, useState, type FormEvent } from "react"

import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"

import { ArrowRight, CircleAlert, Loader2, Mail } from "lucide-react"

import { PasswordInput } from "@/components/features/auth/password-input"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "@/components/ui/toast"
import { authClient } from "@/lib/auth/auth-client"
import { dashboardPathForRole } from "@/lib/auth/roles"
import { isValidEmail } from "@/lib/validation"

function GoogleIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden {...props}>
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.57 5.57 0 0 1-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09A11.99 11.99 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29A7.2 7.2 0 0 1 4.89 12c0-.8.14-1.57.38-2.29V6.62H1.29a11.99 11.99 0 0 0 0 10.76l3.98-3.09Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.7 0 3.99 2.47 1.29 6.62l3.98 3.09C6.22 6.86 8.87 4.75 12 4.75Z"
      />
    </svg>
  )
}

/** Only same-site paths are accepted, so ?redirect= can't become an open redirect. */
function safeRedirect(value: string | null) {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return null
  return value
}

function SignInForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const redirect = safeRedirect(searchParams.get("redirect"))
  const { data: session, isPending, isRefetching } = authClient.useSession()

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})
  const [formError, setFormError] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)

  // Already signed in (for example right after returning from Google)?
  // This reacts to the session (so it still fires when the session arrives
  // after mount), waits for the server-confirmed value instead of a cached
  // one, and navigates at most once per mount so a stale session can't bounce
  // between /signin and the dashboard guards forever.
  const hasNavigated = useRef(false)

  useEffect(() => {
    if (hasNavigated.current || isPending || isRefetching) return

    const user = session?.user
    if (!user || user.status === "blocked") return

    hasNavigated.current = true
    router.replace(redirect ?? dashboardPathForRole(user.role))
  }, [isPending, isRefetching, session, router, redirect])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError("")

    const next: typeof errors = {}
    if (!email.trim()) next.email = "Please enter your email."
    else if (!isValidEmail(email)) next.email = "Enter a valid email address."
    if (!password) next.password = "Please enter your password."
    setErrors(next)
    if (Object.keys(next).length > 0) return

    setSubmitting(true)
    const { data, error } = await authClient.signIn.email({
      email: email.trim(),
      password,
    })
    setSubmitting(false)

    if (error) {
      const message = error.message ?? "Invalid email or password."
      setFormError(message)
      toast.add({ title: "Sign in failed", description: message, type: "error" })
      return
    }

    toast.add({ title: "Welcome back!", type: "success" })
    // Full navigation so the new session cookie is definitely sent with the
    // next request (a client-side push can race the cookie).
    window.location.assign(redirect ?? dashboardPathForRole(data?.user?.role))
  }

  async function handleGoogle() {
    setGoogleLoading(true)
    setFormError("")
    const { error } = await authClient.signIn.social({
      provider: "google",
      // Come back to sign-in with the intended destination preserved.
      callbackURL: redirect
        ? `/signin?redirect=${encodeURIComponent(redirect)}`
        : "/signin",
    })
    if (error) {
      setGoogleLoading(false)
      const message = error.message ?? "Google sign-in is unavailable right now."
      setFormError(message)
      toast.add({ title: "Google sign in failed", description: message, type: "error" })
    }
    // On success the browser is redirected to Google, so there is nothing to reset.
  }

  if (isPending) {
    return (
      <div className="flex h-72 items-center justify-center">
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
        <span className="sr-only">Checking your session…</span>
      </div>
    )
  }

  return (
    <div className="mx-auto flex h-full max-w-md flex-col justify-center">
      <div className="mb-8">
        <p className="text-[11px] font-semibold tracking-[0.22em] text-muted-foreground uppercase">
          Welcome back
        </p>
        <h1 className="mt-3 font-heading text-3xl font-semibold tracking-[-0.035em] text-ink sm:text-4xl">
          Sign in to <span className="font-display font-normal italic">PIXELMART</span>
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Your cart, wishlist and orders are waiting.
        </p>
      </div>

      {/* Google */}
      <Button
        type="button"
        variant="outline"
        onClick={handleGoogle}
        disabled={googleLoading}
        className="h-11 w-full rounded-full bg-card text-sm"
      >
        {googleLoading ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <GoogleIcon className="size-4" />
        )}
        Continue with Google
      </Button>

      <div className="my-6 flex items-center gap-3" aria-hidden>
        <span className="h-px flex-1 bg-border" />
        <span className="text-[10px] font-medium tracking-[0.18em] text-muted-foreground uppercase">
          or with email
        </span>
        <span className="h-px flex-1 bg-border" />
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {formError ? (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-destructive/20 bg-destructive/5 p-3 text-xs text-destructive"
          >
            <CircleAlert className="mt-0.5 size-3.5 shrink-0" />
            {formError}
          </div>
        ) : null}

        <div>
          <Label htmlFor="email">Email</Label>
          <div className="relative mt-1.5">
            <Mail className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value)
                setErrors((current) => ({ ...current, email: undefined }))
              }}
              placeholder="you@example.com"
              autoComplete="email"
              aria-invalid={Boolean(errors.email)}
              className="h-11 rounded-xl pl-10"
            />
          </div>
          {errors.email ? <p className="mt-1.5 text-xs text-destructive">{errors.email}</p> : null}
        </div>

        <div>
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Password</Label>
            <Link
              href="#"
              className="text-xs text-muted-foreground underline-offset-4 hover:text-ink hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <PasswordInput
            id="password"
            value={password}
            onChange={(value) => {
              setPassword(value)
              setErrors((current) => ({ ...current, password: undefined }))
            }}
            placeholder="Your password"
            autoComplete="current-password"
            invalid={Boolean(errors.password)}
            className="mt-1.5"
          />
          {errors.password ? (
            <p className="mt-1.5 text-xs text-destructive">{errors.password}</p>
          ) : null}
        </div>

        <Button
          type="submit"
          disabled={submitting}
          className="group h-11 w-full rounded-full text-sm"
        >
          {submitting ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Signing in…
            </>
          ) : (
            <>
              Sign in
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </>
          )}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        New to PIXELMART?{" "}
        <Link href="/signup" className="font-medium text-ink underline-offset-4 hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  )
}

export default function SignInPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-72 items-center justify-center">
          <Loader2 className="size-6 animate-spin text-muted-foreground" />
        </div>
      }
    >
      <SignInForm />
    </Suspense>
  )
}
