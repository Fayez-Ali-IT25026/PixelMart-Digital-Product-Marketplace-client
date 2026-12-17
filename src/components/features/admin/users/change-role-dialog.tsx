"use client"

import { useState } from "react"

import { Loader2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { toast } from "@/components/ui/toast"
import { updateUserRole } from "@/lib/api/admin-users"
import type { ApiUser, ApiUserRole } from "@/lib/api/client"

const roleOptions: { value: ApiUserRole; label: string; description: string }[] = [
  {
    value: "buyer",
    label: "Buyer",
    description: "Can shop, place orders and manage their own account.",
  },
  {
    value: "seller",
    label: "Seller",
    description: "Can list and manage products in their own store.",
  },
  {
    value: "admin",
    label: "Admin",
    description: "Full access to platform management.",
  },
]

type ChangeRoleDialogProps = {
  user: ApiUser | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onChanged: () => void
}

export function ChangeRoleDialog({
  user,
  open,
  onOpenChange,
  onChanged,
}: ChangeRoleDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        {user ? (
          // Keyed by user so the form state resets for every target.
          <ChangeRoleForm
            key={user.id}
            user={user}
            onOpenChange={onOpenChange}
            onChanged={onChanged}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  )
}

function ChangeRoleForm({
  user,
  onOpenChange,
  onChanged,
}: {
  user: ApiUser
  onOpenChange: (open: boolean) => void
  onChanged: () => void
}) {
  const [role, setRole] = useState<ApiUserRole>(user.role)
  const [saving, setSaving] = useState(false)

  const selected = roleOptions.find((option) => option.value === role)

  async function handleSave() {
    if (saving) return

    setSaving(true)
    try {
      const updated = await updateUserRole(user.id, role)
      toast.add({
        title: "Role updated",
        description: `${updated.name} is now a ${updated.role}.`,
        type: "success",
      })
      onOpenChange(false)
      onChanged()
    } catch (error) {
      toast.add({
        title: "Couldn't change role",
        description: error instanceof Error ? error.message : "Please try again.",
        type: "error",
      })
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle className="text-base font-semibold">Change role</DialogTitle>
        <DialogDescription>
          {user.name} · {user.email}
        </DialogDescription>
      </DialogHeader>

      <div>
        <Label htmlFor="user-role">Role</Label>
        <NativeSelect
          id="user-role"
          value={role}
          onChange={(event) => setRole(event.target.value as ApiUserRole)}
          className="mt-1.5 w-full [&>select]:h-10 [&>select]:rounded-xl"
        >
          {roleOptions.map((option) => (
            <NativeSelectOption key={option.value} value={option.value}>
              {option.label}
            </NativeSelectOption>
          ))}
        </NativeSelect>
        {selected ? (
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
            {selected.description}
          </p>
        ) : null}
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
        <Button
          type="button"
          onClick={handleSave}
          disabled={saving || role === user.role}
        >
          {saving ? <Loader2 className="size-4 animate-spin" /> : null}
          {saving ? "Saving…" : "Save role"}
        </Button>
      </div>
    </>
  )
}
