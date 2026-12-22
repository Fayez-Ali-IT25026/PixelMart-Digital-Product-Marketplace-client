"use client"

import { useState, type ChangeEvent, type FormEvent } from "react"

import Link from "next/link"

import {
  ArrowRight,
  ImageIcon,
  Link2,
  Loader2,
  Mail,
  Upload,
  UserRound,
} from "lucide-react"

import { PasswordInput } from "@/components/features/auth/password-input"
import { FieldError } from "@/components/shared/field-error"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "@/components/ui/toast"
import { authClient } from "@/lib/auth/auth-client"
import { cn } from "@/lib/utils"
import { isValidEmail, isValidImageUrl, passwordIssues } from "@/lib/validation"

type Fields = {
  name: string
  email: string
  image: string
  password: string
  confirmPassword: string
}

type FieldErrors = Partial<Record<keyof Fields, string>>

const emptyForm: Fields = {
  name: "",
  email: "",
  image: "",
  password: "",
  confirmPassword: "",
}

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

export default function SignUpPage() {
  const [form, setForm] = useState<Fields>(emptyForm)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [submitting, setSubmitting] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)

  function update(field: keyof Fields, value: string) {
    setForm((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  function validate() {
    const next: FieldErrors = {}

    if (!form.name.trim()) next.name = "Please enter your name."
    if (!form.email.trim()) next.email = "Please enter your email."
    else if (!isValidEmail(form.email)) next.email = "Enter a valid email address."

    if (!form.image.trim()) next.image = "Add a profile photo URL or upload an image."
    else if (!isValidImageUrl(form.image)) next.image = "Use a valid http(s) image URL."

    const issues = passwordIssues(form.password)
    if (!form.password) next.password = "Please choose a password."
    else if (issues.length) next.password = `Password needs: ${issues.join(", ").toLowerCase()}.`

    if (!form.confirmPassword) next.confirmPassword = "Please confirm your password."
    else if (form.confirmPassword !== form.password) {
      next.confirmPassword = "Passwords don't match."
    }

    setErrors(next)
    return Object.keys(next).length === 0
  }

  async function handleUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return

    setUploading(true)
    try {
      const body = new FormData()
      body.append("image", file)
      const response = await fetch("/api/upload", { method: "POST", body })
      const data = await response.json()

      if (!response.ok) {
        toast.add({
          title: "Upload failed",
          description: data.error ?? "Please try again.",
          type: "error",
        })
        return
      }

      update("image", data.url)
      toast.add({ title: "Photo uploaded", type: "success" })
    } catch {
      toast.add({
        title: "Upload failed",
        description: "Could not reach the server. Please try again.",
        type: "error",
      })
    } finally {
      setUploading(false)
      event.target.value = ""
    }
  }

  async function handleGoogle() {
    setGoogleLoading(true)
    // Same provider/config as the sign-in page. A new Google account is
    // created with the default Buyer role by the existing auth hooks.
    const { error } = await authClient.signIn.social({
      provider: "google",
      callbackURL: "/signin",
    })
    if (error) {
      setGoogleLoading(false)
      toast.add({
        title: "Google sign up failed",
        description: error.message ?? "Google sign-in is unavailable right now.",
        type: "error",
      })
    }
    // On success the browser is redirected to Google, so there is nothing to reset.
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!validate()) return

    setSubmitting(true)
    const { error } = await authClient.signUp.email({
      name: form.name.trim(),
      email: form.email.trim(),
      password: form.password,
      image: form.image.trim(),
    })

    if (error) {
      setSubmitting(false)
      toast.add({
        title: "Couldn't create your account",
        description: error.message ?? "Please try again.",
        type: "error",
      })
      return
    }

    // Every new account starts as Buyer. The Seller role is only granted
    // after an Admin approves a seller application.
    setSubmitting(false)

    // Refresh the navbar session so it reflects the new account.
    authClient.$store.notify("$sessionSignal")

    toast.add({
      title: "Welcome to PIXELMART!",
      description: "Your account is ready.",
      type: "success",
    })
    // Full navigation so the new session cookie is definitely sent with the
    // next request (a client-side push can race the cookie).
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- guarantees the session cookie is included
    window.location.assign("/dashboard/buyer")
  }

  return (
    <div className="mx-auto flex h-full max-w-md flex-col justify-center">
      <div className="mb-8">
        <p className="text-[11px] font-semibold tracking-[0.22em] text-muted-foreground uppercase">
          Create account
        </p>
        <h1 className="mt-3 font-heading text-3xl font-semibold tracking-[-0.035em] text-ink sm:text-4xl">
          Join <span className="font-display font-normal italic">PIXELMART</span>
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          It takes less than a minute. You can apply to sell later.
        </p>
      </div>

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
        {/* Name */}
        <div>
          <Label htmlFor="name">Name</Label>
          <div className="relative mt-1.5">
            <UserRound className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="name"
              value={form.name}
              onChange={(event) => update("name", event.target.value)}
              placeholder="Ayesha Rahman"
              autoComplete="name"
              aria-invalid={Boolean(errors.name)}
              className="h-11 rounded-xl pl-10"
            />
          </div>
          <FieldError message={errors.name} />
        </div>

        {/* Email */}
        <div>
          <Label htmlFor="email">Email</Label>
          <div className="relative mt-1.5">
            <Mail className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="email"
              type="email"
              value={form.email}
              onChange={(event) => update("email", event.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              aria-invalid={Boolean(errors.email)}
              className="h-11 rounded-xl pl-10"
            />
          </div>
          <FieldError message={errors.email} />
        </div>

        {/* Profile photo */}
        <div>
          <Label htmlFor="image">Profile photo</Label>
          <div className="mt-1.5 flex items-start gap-3">
            <Avatar className="size-12 shrink-0">
              {form.image && isValidImageUrl(form.image) ? (
                <AvatarImage src={form.image} alt="" />
              ) : null}
              <AvatarFallback className="bg-muted text-muted-foreground">
                <ImageIcon className="size-5" />
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1 space-y-2">
              <div className="relative">
                <Link2 className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="image"
                  value={form.image}
                  onChange={(event) => update("image", event.target.value)}
                  placeholder="https://example.com/photo.jpg"
                  aria-invalid={Boolean(errors.image)}
                  className="h-11 rounded-xl pl-10"
                />
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <label
                  className={cn(
                    buttonVariants({ variant: "outline", size: "sm" }),
                    "cursor-pointer rounded-full"
                  )}
                >
                  {uploading ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    <Upload className="size-3.5" />
                  )}
                  {uploading ? "Uploading…" : "Upload image"}
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={handleUpload}
                    disabled={uploading}
                  />
                </label>
                <span className="text-[11px] text-muted-foreground">
                  or paste a direct image URL
                </span>
              </div>
            </div>
          </div>
          <FieldError message={errors.image} />
        </div>

        {/* Password */}
        <div>
          <Label htmlFor="password">Password</Label>
          <PasswordInput
            id="password"
            value={form.password}
            onChange={(value) => update("password", value)}
            autoComplete="new-password"
            invalid={Boolean(errors.password)}
            showRules
            className="mt-1.5"
          />
          <FieldError message={errors.password} />
        </div>

        {/* Confirm password */}
        <div>
          <Label htmlFor="confirmPassword">Confirm password</Label>
          <PasswordInput
            id="confirmPassword"
            value={form.confirmPassword}
            onChange={(value) => update("confirmPassword", value)}
            placeholder="Repeat your password"
            autoComplete="new-password"
            invalid={Boolean(errors.confirmPassword)}
            className="mt-1.5"
          />
          <FieldError message={errors.confirmPassword} />
        </div>

        <Button
          type="submit"
          disabled={submitting}
          className="group h-11 w-full rounded-full text-sm"
        >
          {submitting ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Creating account…
            </>
          ) : (
            <>
              Create account
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </>
          )}
        </Button>

        <p className="text-center text-[11px] leading-relaxed text-muted-foreground">
          By continuing you agree to our{" "}
          <Link href="#" className="underline underline-offset-2 hover:text-ink">
            Terms
          </Link>{" "}
          and{" "}
          <Link href="#" className="underline underline-offset-2 hover:text-ink">
            Privacy Policy
          </Link>
          .
        </p>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link href="/signin" className="font-medium text-ink underline-offset-4 hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  )
}
