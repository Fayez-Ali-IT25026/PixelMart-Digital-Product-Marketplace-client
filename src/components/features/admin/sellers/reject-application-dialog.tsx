"use client"

import { useState, type FormEvent } from "react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import { rejectSellerApplication } from "@/lib/api/admin-sellers"
import type { ApiSellerApplication } from "@/lib/api/client"

type RejectApplicationDialogProps = {
  application: ApiSellerApplication | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onChanged: () => void
}

export function RejectApplicationDialog({
  application,
  open,
  onOpenChange,
  onChanged,
}: RejectApplicationDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        {application ? (
          // Keyed by application so the reason resets for every target.
          <RejectForm
            key={application.id}
            application={application}
            onOpenChange={onOpenChange}
            onChanged={onChanged}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  )
}

function RejectForm({
  application,
  onOpenChange,
  onChanged,
}: {
  application: ApiSellerApplication
  onOpenChange: (open: boolean) => void
  onChanged: () => void
}) {
  const [reason, setReason] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const trimmed = reason.trim()
    if (!trimmed) {
      setError("Please explain why this application is rejected.")
      return
    }

    setError(null)
    setSaving(true)
    try {
      await rejectSellerApplication(application.id, trimmed)
      toast.add({
        title: "Application rejected",
        description: `The reason was saved for ${application.applicantName}.`,
        type: "success",
      })
      onOpenChange(false)
      onChanged()
    } catch (err) {
      toast.add({
        title: "Couldn't reject application",
        description: err instanceof Error ? err.message : "Please try again.",
        type: "error",
      })
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <DialogHeader>
        <DialogTitle className="text-base font-semibold">Reject application</DialogTitle>
        <DialogDescription>
          {application.applicantName} · {application.applicantEmail}
        </DialogDescription>
      </DialogHeader>

      <div>
        <Label htmlFor="rejection-reason">Rejection reason</Label>
        <Textarea
          id="rejection-reason"
          value={reason}
          onChange={(event) => {
            setReason(event.target.value)
            setError(null)
          }}
          rows={4}
          placeholder="Explain what needs to change before they can reapply…"
          aria-invalid={Boolean(error)}
          className="mt-1.5 rounded-xl"
        />
        {error ? <p className="mt-1.5 text-xs text-destructive">{error}</p> : null}
        <p className="mt-1.5 text-[11px] text-muted-foreground">
          The applicant will see this reason on their dashboard.
        </p>
      </div>

      <div className="flex justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => onOpenChange(false)}
          disabled={saving}
        >
          Cancel
        </Button>
        <Button type="submit" variant="destructive" disabled={saving}>
          {saving ? "Rejecting…" : "Reject application"}
        </Button>
      </div>
    </form>
  )
}
