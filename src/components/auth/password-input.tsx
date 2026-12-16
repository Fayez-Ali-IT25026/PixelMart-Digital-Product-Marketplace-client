"use client"

import { useState } from "react"

import { Check, Eye, EyeOff, X } from "lucide-react"

import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

const rules = [
  { label: "6+ characters", test: (value: string) => value.length >= 6 },
  { label: "Uppercase letter", test: (value: string) => /[A-Z]/.test(value) },
  { label: "Lowercase letter", test: (value: string) => /[a-z]/.test(value) },
]

type PasswordInputProps = {
  id: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  autoComplete?: string
  invalid?: boolean
  /** Shows a live checklist of the password rules. */
  showRules?: boolean
  className?: string
}

export function PasswordInput({
  id,
  value,
  onChange,
  placeholder = "Enter your password",
  autoComplete,
  invalid,
  showRules,
  className,
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false)

  return (
    <div className={className}>
      <div className="relative">
        <Input
          id={id}
          type={visible ? "text" : "password"}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          aria-invalid={invalid}
          className="h-11 rounded-xl pr-11"
        />
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? "Hide password" : "Show password"}
          className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-muted-foreground transition-colors hover:text-ink"
        >
          {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      </div>

      {showRules ? (
        <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted-foreground">
          {rules.map((rule) => {
            const met = rule.test(value)
            return (
              <li
                key={rule.label}
                className={cn("flex items-center gap-1", met && "text-emerald-600")}
              >
                {met ? <Check className="size-3" /> : <X className="size-3 opacity-50" />}
                {rule.label}
              </li>
            )
          })}
        </ul>
      ) : null}
    </div>
  )
}
