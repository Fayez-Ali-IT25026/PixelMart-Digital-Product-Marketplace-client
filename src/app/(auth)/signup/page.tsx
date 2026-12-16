"use client"

import { useState, type ChangeEvent, type FormEvent } from "react"

import Link from "next/link"
import { useRouter } from "next/navigation"

import {
  ArrowRight,
  ImageIcon,
  Link2,
  Loader2,
  Mail,
  ShoppingBag,
  Store,
  Upload,
  UserRound,
} from "lucide-react"

import { PasswordInput } from "@/components/auth/password-input"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "@/components/ui/toast"
import { authClient } from "@/lib/auth-client"
import { dashboardPathForRole, PUBLIC_ROLES, type PublicRole } from "@/lib/roles"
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

const roleOptions = [
  {
    value: "buyer",
    label: "Buyer",
    caption: "Shop the best of PIXELMART",
    icon: ShoppingBag,
  },
  {
    value: "seller",
    label: "Seller",
    caption: "Sell your products to thousands",
    icon: Store,
  },
] as const

function FieldError({ message }: { message?: string }) {
  if (!message) return null
  return <p className="mt-1.5 text-xs text-destructive">{message}</p>
}

export default function SignUpPage() {
  const router = useRouter()
  const [form, setForm] = useState<Fields>(emptyForm)
  const [role, setRole] = useState<PublicRole>("buyer")
  const [errors, setErrors] = useState<FieldErrors>({})
  const [submitting, setSubmitting] = useState(false)
  const [uploading, setUploading] = useState(false)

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

    // Every new account starts as Buyer. Sellers are promoted by a
    // server-validated one-time request (admin is never possible here).
    let finalRole = "buyer"
    if (role === "seller") {
      const response = await fetch("/api/account/role", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ role }),
      })
      if (response.ok) {
        finalRole = "seller"
      } else {
        const data = await response.json().catch(() => null)
        toast.add({
          title: "Seller role not saved",
          description: data?.error ?? "Your account was created as a Buyer.",
          type: "error",
        })
      }
    }
    setSubmitting(false)

    // Refresh the navbar session so it reflects the final role.
    authClient.$store.notify("$sessionSignal")

    toast.add({
      title: "Welcome to PIXELMART!",
      description: "Your account is ready.",
      type: "success",
    })
    router.push(dashboardPathForRole(finalRole))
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
          Buyer or seller &mdash; it takes less than a minute.
        </p>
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

        {/* Role */}
        <div>
          <Label>I&apos;m joining as</Label>
          <div className="mt-1.5 grid grid-cols-2 gap-2.5" role="radiogroup" aria-label="Account type">
            {roleOptions.map((option) => {
              const selected = role === option.value
              const Icon = option.icon
              return (
                <button
                  key={option.value}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setRole(option.value)}
                  className={cn(
                    "flex flex-col items-start gap-2 rounded-2xl border p-3.5 text-left transition-all duration-200",
                    selected
                      ? "border-ink bg-ink text-paper shadow-md"
                      : "border-border bg-background hover:border-ink/30 hover:bg-muted/50"
                  )}
                >
                  <span
                    className={cn(
                      "flex size-8 items-center justify-center rounded-xl",
                      selected ? "bg-paper/15" : "bg-muted"
                    )}
                  >
                    <Icon className="size-4" />
                  </span>
                  <span className="text-sm font-medium">{option.label}</span>
                  <span
                    className={cn(
                      "text-[11px] leading-snug",
                      selected ? "text-paper/60" : "text-muted-foreground"
                    )}
                  >
                    {option.caption}
                  </span>
                </button>
              )
            })}
          </div>
          <p className="mt-2 text-[11px] text-muted-foreground">
            {PUBLIC_ROLES.includes(role) ? "You can switch roles later from your account." : null}
          </p>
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
