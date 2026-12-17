"use client"

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react"

import { Camera, Loader2, Pencil, ShieldAlert, X } from "lucide-react"

import { FieldError } from "@/components/shared/field-error"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import type { ApiProfile } from "@/lib/api/client"
import { fetchProfile, saveProfile } from "@/lib/api/profile"
import { cn, getInitials } from "@/lib/utils"
import { isValidImageUrl } from "@/lib/validation"

type ProfileForm = {
  name: string
  phone: string
  bio: string
  image: string
}

type FieldErrors = Partial<Record<keyof ProfileForm, string>>

const MAX_IMAGE_BYTES = 5 * 1024 * 1024

function formFrom(profile: ApiProfile): ProfileForm {
  return {
    name: profile.name,
    phone: profile.phone ?? "",
    bio: profile.bio ?? "",
    image: profile.image ?? "",
  }
}

export function BuyerProfileView() {
  const [profile, setProfile] = useState<ApiProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)

  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState<ProfileForm>({
    name: "",
    phone: "",
    bio: "",
    image: "",
  })
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)

  useEffect(() => {
    let cancelled = false

    async function load() {
      setLoading(true)
      setError(null)
      try {
        const data = await fetchProfile()
        if (cancelled) return
        setProfile(data)
        setForm(formFrom(data))
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error && err.message === "Session expired"
              ? "Session expired"
              : err instanceof Error
                ? err.message
                : "Couldn't load your profile."
          )
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [refreshKey])

  function update(field: keyof ProfileForm, value: string) {
    setForm((current) => ({ ...current, [field]: value }))
    setFieldErrors((current) => ({ ...current, [field]: undefined }))
  }

  function startEditing() {
    if (!profile) return
    setForm(formFrom(profile))
    setFieldErrors({})
    setEditing(true)
  }

  function cancelEditing() {
    if (profile) setForm(formFrom(profile))
    setFieldErrors({})
    setEditing(false)
  }

  function validate() {
    const next: FieldErrors = {}

    if (form.name.trim().length < 2) next.name = "Name must be at least 2 characters."
    if (form.phone.trim().length > 20) next.phone = "Phone is too long."
    if (form.bio.length > 500) next.bio = "Bio must be 500 characters or less."
    if (form.image.trim() && !isValidImageUrl(form.image)) {
      next.image = "Upload a valid image."
    }

    setFieldErrors(next)
    return Object.keys(next).length === 0
  }

  async function handleUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ""
    if (!file) return

    if (!file.type.startsWith("image/")) {
      toast.add({
        title: "Invalid file",
        description: "Only image files are allowed.",
        type: "error",
      })
      return
    }
    if (file.size > MAX_IMAGE_BYTES) {
      toast.add({
        title: "Image too large",
        description: "Use an image smaller than 5 MB.",
        type: "error",
      })
      return
    }

    setUploading(true)
    try {
      const body = new FormData()
      body.append("image", file)
      const response = await fetch("/api/upload", { method: "POST", body })
      const data = await response.json().catch(() => null)

      if (!response.ok) {
        throw new Error(data?.error ?? "Upload failed")
      }

      update("image", data.url)
      toast.add({ title: "Image uploaded", type: "success" })
    } catch (err) {
      toast.add({
        title: "Upload failed",
        description: err instanceof Error ? err.message : "Please try again.",
        type: "error",
      })
    } finally {
      setUploading(false)
    }
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (saving || !validate()) return

    setSaving(true)
    try {
      const updated = await saveProfile({
        name: form.name.trim(),
        phone: form.phone.trim(),
        bio: form.bio.trim(),
        image: form.image.trim(),
      })
      setProfile(updated)
      setForm(formFrom(updated))
      setEditing(false)
      toast.add({ title: "Profile updated", type: "success" })
    } catch (err) {
      toast.add({
        title: "Couldn't save your profile",
        description: err instanceof Error ? err.message : "Please try again.",
        type: "error",
      })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      <div>
        <h1 className="font-heading text-2xl font-semibold tracking-[-0.03em] text-ink sm:text-3xl">
          Profile
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Manage how you appear across PIXELMART.
        </p>
      </div>

      {loading ? (
        <Skeleton className="h-64 w-full rounded-2xl" />
      ) : error ? (
        <div className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          <ShieldAlert className="mt-0.5 size-4 shrink-0" />
          {error}
          <Button
            variant="ghost"
            size="sm"
            className="ml-auto rounded-full"
            onClick={() => setRefreshKey((key) => key + 1)}
          >
            Retry
          </Button>
        </div>
      ) : profile ? (
        editing ? (
          <form
            onSubmit={handleSave}
            className="rounded-2xl border border-border/70 bg-card p-5 sm:p-6"
            noValidate
          >
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-heading text-base font-semibold text-ink">
                Edit profile
              </h2>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="rounded-full"
                onClick={cancelEditing}
                disabled={saving}
              >
                <X className="size-3.5" />
                Cancel
              </Button>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
                <Avatar className="size-16">
                  {form.image && isValidImageUrl(form.image) ? (
                    <AvatarImage src={form.image} alt="" />
                  ) : null}
                  <AvatarFallback className="bg-ink text-lg font-semibold text-paper">
                    {getInitials(form.name || profile.name)}
                  </AvatarFallback>
                </Avatar>

                <div>
                  <div className="flex flex-wrap gap-2">
                    <label
                      className={cn(
                        buttonVariants({ variant: "outline", size: "sm" }),
                        "cursor-pointer rounded-full"
                      )}
                    >
                      {uploading ? (
                        <Loader2 className="size-3.5 animate-spin" />
                      ) : (
                        <Camera className="size-3.5" />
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

                    {form.image ? (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="rounded-full text-muted-foreground"
                        onClick={() => update("image", "")}
                      >
                        Remove
                      </Button>
                    ) : null}
                  </div>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    JPG, PNG, GIF or WebP - max 5 MB.
                  </p>
                  <FieldError message={fieldErrors.image} />
                </div>
              </div>

              <div>
                <Label htmlFor="profile-name">Display name</Label>
                <Input
                  id="profile-name"
                  value={form.name}
                  onChange={(event) => update("name", event.target.value)}
                  aria-invalid={Boolean(fieldErrors.name)}
                  className="mt-1.5 h-10 rounded-xl"
                />
                <FieldError message={fieldErrors.name} />
              </div>

              <div>
                <Label htmlFor="profile-email">Email</Label>
                <Input
                  id="profile-email"
                  value={profile.email}
                  disabled
                  readOnly
                  className="mt-1.5 h-10 rounded-xl"
                />
                <p className="mt-1 text-[11px] text-muted-foreground">
                  Email changes require verification and aren&apos;t available here.
                </p>
              </div>

              <div>
                <Label htmlFor="profile-phone">Phone</Label>
                <Input
                  id="profile-phone"
                  value={form.phone}
                  onChange={(event) => update("phone", event.target.value)}
                  placeholder="+880 1XXX-XXXXXX"
                  aria-invalid={Boolean(fieldErrors.phone)}
                  className="mt-1.5 h-10 rounded-xl"
                />
                <FieldError message={fieldErrors.phone} />
              </div>

              <div className="sm:col-span-2">
                <Label htmlFor="profile-bio">Bio</Label>
                <Textarea
                  id="profile-bio"
                  value={form.bio}
                  onChange={(event) => update("bio", event.target.value)}
                  rows={4}
                  maxLength={500}
                  placeholder="A short introduction about you…"
                  aria-invalid={Boolean(fieldErrors.bio)}
                  className="mt-1.5 rounded-xl"
                />
                <div className="flex items-start justify-between gap-3">
                  <FieldError message={fieldErrors.bio} />
                  <span className="mt-1 text-[11px] text-muted-foreground">
                    {form.bio.length}/500
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-5 flex gap-2">
              <Button type="submit" disabled={saving} className="rounded-full">
                {saving ? <Loader2 className="size-4 animate-spin" /> : null}
                {saving ? "Saving…" : "Save changes"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={cancelEditing}
                disabled={saving}
                className="rounded-full"
              >
                Cancel
              </Button>
            </div>
          </form>
        ) : (
          <section className="rounded-2xl border border-border/70 bg-card p-5 sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <Avatar className="size-16">
                {profile.image ? <AvatarImage src={profile.image} alt="" /> : null}
                <AvatarFallback className="bg-ink text-lg font-semibold text-paper">
                  {getInitials(profile.name)}
                </AvatarFallback>
              </Avatar>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-heading text-xl font-semibold text-ink">
                    {profile.name}
                  </h2>
                  <Badge variant="outline" className="rounded-full capitalize">
                    {profile.role}
                  </Badge>
                </div>
                <p className="mt-0.5 truncate text-sm text-muted-foreground">
                  {profile.email}
                </p>
              </div>

              <Button
                variant="outline"
                size="sm"
                className="w-fit rounded-full"
                onClick={startEditing}
              >
                <Pencil className="size-3.5" />
                Edit profile
              </Button>
            </div>

            <dl className="mt-6 grid gap-4 border-t pt-5 sm:grid-cols-2">
              <div>
                <dt className="text-[10px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                  Phone
                </dt>
                <dd className="mt-1 text-sm text-ink">
                  {profile.phone ?? "Not added yet"}
                </dd>
              </div>
              <div>
                <dt className="text-[10px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                  Email
                </dt>
                <dd className="mt-1 truncate text-sm text-ink">{profile.email}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-[10px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                  Bio
                </dt>
                <dd className="mt-1 text-sm leading-relaxed whitespace-pre-line text-ink">
                  {profile.bio ?? "No bio yet."}
                </dd>
              </div>
            </dl>
          </section>
        )
      ) : null}
    </div>
  )
}
