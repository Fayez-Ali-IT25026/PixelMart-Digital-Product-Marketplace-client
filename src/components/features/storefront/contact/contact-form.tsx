"use client"

import { useState, type FormEvent } from "react"

import { CheckCircle2, Loader2, Send } from "lucide-react"

import { FieldError } from "@/components/shared/field-error"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import { submitContactMessage } from "@/lib/api/contact"
import { isValidEmail } from "@/lib/validation"

type Fields = {
  name: string
  email: string
  subject: string
  message: string
}

type FieldErrors = Partial<Record<keyof Fields, string>>

const emptyForm: Fields = { name: "", email: "", subject: "", message: "" }

export function ContactForm() {
  const [form, setForm] = useState<Fields>(emptyForm)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [submitting, setSubmitting] = useState(false)
  const [sent, setSent] = useState(false)

  function update(field: keyof Fields, value: string) {
    setForm((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  function validate() {
    const next: FieldErrors = {}

    if (form.name.trim().length < 2) next.name = "Please enter your name."
    if (!isValidEmail(form.email)) next.email = "Enter a valid email address."
    if (form.subject.trim().length < 3) next.subject = "Add a short subject."
    if (form.message.trim().length < 10) {
      next.message = "Tell us a bit more (at least 10 characters)."
    }

    setErrors(next)
    return Object.keys(next).length === 0
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting || !validate()) return

    setSubmitting(true)
    try {
      await submitContactMessage({
        name: form.name.trim(),
        email: form.email.trim(),
        subject: form.subject.trim(),
        message: form.message.trim(),
      })
      // Only shown after the backend stored the message.
      setSent(true)
      setForm(emptyForm)
    } catch (err) {
      toast.add({
        title: "Couldn't send your message",
        description: err instanceof Error ? err.message : "Please try again.",
        type: "error",
      })
    } finally {
      setSubmitting(false)
    }
  }

  if (sent) {
    return (
      <div className="rounded-3xl border border-emerald-500/25 bg-emerald-500/5 p-6 text-center sm:p-8">
        <CheckCircle2 className="mx-auto size-8 text-emerald-600" />
        <h2 className="mt-3 font-heading text-lg font-semibold text-ink">
          Message sent
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Thanks for reaching out - we&apos;ll reply to your email.
        </p>
        <Button
          variant="outline"
          size="sm"
          className="mt-4 rounded-full"
          onClick={() => setSent(false)}
        >
          Send another message
        </Button>
      </div>
    )
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl border border-border/70 bg-card p-5 sm:p-6"
      noValidate
    >
      <h2 className="font-heading text-lg font-semibold text-ink">Send us a message</h2>
      <p className="mt-0.5 text-xs text-muted-foreground">
        We usually reply within two business days.
      </p>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="contact-name">Your name</Label>
          <Input
            id="contact-name"
            value={form.name}
            onChange={(event) => update("name", event.target.value)}
            aria-invalid={Boolean(errors.name)}
            className="mt-1.5 h-10 rounded-xl"
          />
          <FieldError message={errors.name} />
        </div>

        <div>
          <Label htmlFor="contact-email">Email</Label>
          <Input
            id="contact-email"
            type="email"
            value={form.email}
            onChange={(event) => update("email", event.target.value)}
            aria-invalid={Boolean(errors.email)}
            className="mt-1.5 h-10 rounded-xl"
          />
          <FieldError message={errors.email} />
        </div>

        <div className="sm:col-span-2">
          <Label htmlFor="contact-subject">Subject</Label>
          <Input
            id="contact-subject"
            value={form.subject}
            onChange={(event) => update("subject", event.target.value)}
            aria-invalid={Boolean(errors.subject)}
            className="mt-1.5 h-10 rounded-xl"
          />
          <FieldError message={errors.subject} />
        </div>

        <div className="sm:col-span-2">
          <Label htmlFor="contact-message">Message</Label>
          <Textarea
            id="contact-message"
            value={form.message}
            onChange={(event) => update("message", event.target.value)}
            rows={5}
            maxLength={2000}
            aria-invalid={Boolean(errors.message)}
            className="mt-1.5 rounded-xl"
          />
          <FieldError message={errors.message} />
        </div>
      </div>

      <Button
        type="submit"
        className="mt-5 h-10 rounded-full"
        disabled={submitting}
      >
        {submitting ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <Send className="size-4" />
        )}
        {submitting ? "Sending…" : "Send message"}
      </Button>
    </form>
  )
}
