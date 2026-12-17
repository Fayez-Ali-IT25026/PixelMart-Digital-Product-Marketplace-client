"use client"

import { useState, type FormEvent } from "react"

import { ArrowRight, Check, Sparkles } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export function NewsletterForm() {
  const [email, setEmail] = useState("")
  const [subscribed, setSubscribed] = useState(false)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!email.trim()) return
    setSubscribed(true)
  }

  if (subscribed) {
    return (
      <div className="mx-auto mt-7 flex max-w-md items-center justify-center gap-2.5 rounded-full border border-ink/10 bg-background px-5 py-3 text-sm font-medium text-ink">
        <span className="flex size-5 items-center justify-center rounded-full bg-ink text-paper">
          <Check className="size-3" />
        </span>
        You&apos;re on the list. Watch your inbox on Friday.
      </div>
    )
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto mt-7 flex max-w-md flex-col gap-2 sm:flex-row"
    >
      <Input
        type="email"
        required
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        placeholder="you@example.com"
        aria-label="Email address"
        className="h-11 flex-1 rounded-full border-border bg-background px-5 text-sm"
      />
      <Button type="submit" className="group h-11 shrink-0 rounded-full px-6 text-sm">
        Subscribe
        <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
      </Button>
    </form>
  )
}

export function Newsletter() {
  return (
    <section className="shell pb-16 md:pb-24">
      <div className="relative overflow-hidden rounded-[2rem] border border-border bg-card px-6 py-12 text-center sm:px-10 md:py-16">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-dots opacity-40 [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_70%)]"
        />
        <Sparkles
          aria-hidden
          className="absolute top-6 left-6 size-4 text-brand/50"
        />
        <Sparkles
          aria-hidden
          className="absolute right-8 bottom-8 size-3 text-ink/20"
        />

        <div className="relative">
          <p className="text-[11px] font-semibold tracking-[0.22em] text-muted-foreground uppercase">
            Newsletter
          </p>
          <h2 className="mx-auto mt-4 max-w-xl font-heading text-3xl font-semibold tracking-[-0.035em] text-balance text-ink sm:text-4xl">
            The good stuff,{" "}
            <span className="font-display font-normal italic">before everyone else.</span>
          </h2>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
            One email a week. New drops, editor picks and subscriber-only offers.
          </p>
          <NewsletterForm />
          <p className="mt-4 text-[11px] text-muted-foreground/70">
            No spam. Unsubscribe anytime.
          </p>
        </div>
      </div>
    </section>
  )
}
