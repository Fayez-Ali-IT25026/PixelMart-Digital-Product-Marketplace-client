"use client"

import { useState, type FormEvent } from "react"

import { Loader2, Send } from "lucide-react"

import { FieldError } from "@/components/shared/field-error"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import { submitSellerApplication } from "@/lib/api/seller-applications"

type Fields = {
  businessName: string
  phone: string
  address: string
  website: string
  businessDescription: string
}

type FieldErrors = Partial<Record<keyof Fields, string>>

const emptyForm: Fields = {
  businessName: "",
  phone: "",
  address: "",
  website: "",
  businessDescription: "",
}

/** Buyer-facing form for a new (or renewed) seller application. */
export function ApplicationForm({ onSubmitted }: { onSubmitted: () => void }) {
  const [form, setForm] = useState<Fields>(emptyForm)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [submitting, setSubmitting] = useState(false)

  function update(field: keyof Fields, value: string) {
    setForm((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  function validate() {
    const next: FieldErrors = {}

    if (form.businessName.trim().length < 2) {
      next.businessName = "Enter your business or store name."
    }
    if (form.businessDescription.trim().length < 20) {
      next.businessDescription = "Tell us a bit more (at least 20 characters)."
    }
    if (form.phone.trim().length < 6) {
      next.phone = "Enter a valid phone number."
    }
    if (form.address.trim().length < 5) {
      next.address = "Enter your business address."
    }
    if (form.website.trim()) {
      try {
        new URL(form.website.trim())
      } catch {
        next.website = "Enter a valid URL (https://…)."
      }
    }

    setErrors(next)
    return Object.keys(next).length === 0
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting || !validate()) return

    setSubmitting(true)
    try {
      await submitSellerApplication({
        businessName: form.businessName.trim(),
        businessDescription: form.businessDescription.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
        website: form.website.trim() || undefined,
      })

      toast.add({
        title: "Application submitted",
        description: "An admin will review it soon.",
        type: "success",
      })
      setForm(emptyForm)
      onSubmitted()
    } catch (error) {
      toast.add({
        title: "Couldn't submit application",
        description: error instanceof Error ? error.message : "Please try again.",
        type: "error",
      })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-border/70 bg-card p-5 sm:p-6"
      noValidate
    >
      <h2 className="font-heading text-base font-semibold tracking-tight text-ink">
        Apply to sell
      </h2>
      <p className="mt-0.5 text-xs text-muted-foreground">
        Tell us about your store. An admin reviews every application.
      </p>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="businessName">Business name</Label>
          <Input
            id="businessName"
            value={form.businessName}
            onChange={(event) => update("businessName", event.target.value)}
            placeholder="PixelMart Labs"
            aria-invalid={Boolean(errors.businessName)}
            className="mt-1.5 h-10 rounded-xl"
          />
          <FieldError message={errors.businessName} />
        </div>

        <div>
          <Label htmlFor="phone">Phone</Label>
          <Input
            id="phone"
            value={form.phone}
            onChange={(event) => update("phone", event.target.value)}
            placeholder="+880 1XXX-XXXXXX"
            aria-invalid={Boolean(errors.phone)}
            className="mt-1.5 h-10 rounded-xl"
          />
          <FieldError message={errors.phone} />
        </div>

        <div>
          <Label htmlFor="address">Business address</Label>
          <Input
            id="address"
            value={form.address}
            onChange={(event) => update("address", event.target.value)}
            placeholder="Street, city, country"
            aria-invalid={Boolean(errors.address)}
            className="mt-1.5 h-10 rounded-xl"
          />
          <FieldError message={errors.address} />
        </div>

        <div>
          <Label htmlFor="website">Website (optional)</Label>
          <Input
            id="website"
            value={form.website}
            onChange={(event) => update("website", event.target.value)}
            placeholder="https://your-store.com"
            aria-invalid={Boolean(errors.website)}
            className="mt-1.5 h-10 rounded-xl"
          />
          <FieldError message={errors.website} />
        </div>

        <div className="sm:col-span-2">
          <Label htmlFor="businessDescription">About your business</Label>
          <Textarea
            id="businessDescription"
            value={form.businessDescription}
            onChange={(event) => update("businessDescription", event.target.value)}
            rows={5}
            placeholder="What do you sell, who is it for, and why should buyers trust your store?"
            aria-invalid={Boolean(errors.businessDescription)}
            className="mt-1.5 rounded-xl"
          />
          <FieldError message={errors.businessDescription} />
        </div>
      </div>

      <Button type="submit" disabled={submitting} className="mt-5 h-10 rounded-full">
        {submitting ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <Send className="size-4" />
        )}
        {submitting ? "Submitting…" : "Submit application"}
      </Button>
    </form>
  )
}
