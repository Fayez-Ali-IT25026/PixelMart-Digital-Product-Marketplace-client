"use client"

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react"

import {
  CalendarDays,
  Camera,
  Loader2,
  MapPin,
  Pencil,
  ShieldAlert,
  ShieldCheck,
  UserRound,
  X,
} from "lucide-react"

import { FieldError } from "@/components/shared/field-error"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import type { ApiProfile } from "@/lib/api/client"
import { fetchProfile, saveProfile } from "@/lib/api/profile"
import { cn, formatDate, getInitials } from "@/lib/utils"
import { isValidImageUrl } from "@/lib/validation"

type ProfileForm = {
  name: string
  phone: string
  bio: string
  location: string
  gender: string
  dateOfBirth: string
  image: string
}

type FieldErrors = Partial<Record<keyof ProfileForm, string>>

const MAX_IMAGE_BYTES = 5 * 1024 * 1024

const genderOptions = [
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
  { value: "other", label: "Other" },
  { value: "prefer_not_to_say", label: "Prefer not to say" },
]

function formFrom(profile: ApiProfile): ProfileForm {
  return {
    name: profile.name,
    phone: profile.phone ?? "",
    bio: profile.bio ?? "",
    location: profile.location ?? "",
    gender: profile.gender ?? "",
    dateOfBirth: profile.dateOfBirth ?? "",
    image: profile.image ?? "",
  }
}

function genderLabel(value: string | null) {
  if (!value) return "Not specified"
  return genderOptions.find((option) => option.value === value)?.label ?? value
}

function Info({
  label,
  value,
  className,
}: {
  label: string
  value: React.ReactNode
  className?: string
}) {
  return (
    <div className={className}>
      <dt className="text-[10px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
        {label}
      </dt>
      <dd className="mt-1 text-sm break-words text-ink">{value}</dd>
    </div>
  )
}

export function AdminProfileView() {
  const [profile, setProfile] = useState<ApiProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)

  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState<ProfileForm>({
    name: "",
    phone: "",
    bio: "",
    location: "",
    gender: "",
    dateOfBirth: "",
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
    if (form.location.length > 100) next.location = "Location is too long."
    if (form.dateOfBirth) {
      const date = new Date(form.dateOfBirth)
      if (Number.isNaN(date.getTime()) || date > new Date()) {
        next.dateOfBirth = "Enter a valid past date."
      }
    }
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

      if (!response.ok) throw new Error(data?.error ?? "Upload failed")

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
        location: form.location.trim(),
        gender: form.gender,
        dateOfBirth: form.dateOfBirth,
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
          Admin Profile
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Your personal information and account details.
        </p>
      </div>

      {loading ? (
        <div className="flex flex-col gap-3">
          <Skeleton className="h-72 w-full rounded-2xl" />
          <Skeleton className="h-32 w-full rounded-2xl" />
        </div>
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
        <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
          {editing ? (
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
                  <Label htmlFor="admin-name">Full name</Label>
                  <Input
                    id="admin-name"
                    value={form.name}
                    onChange={(event) => update("name", event.target.value)}
                    aria-invalid={Boolean(fieldErrors.name)}
                    className="mt-1.5 h-10 rounded-xl"
                  />
                  <FieldError message={fieldErrors.name} />
                </div>

                <div>
                  <Label htmlFor="admin-email">Email</Label>
                  <Input
                    id="admin-email"
                    value={profile.email}
                    disabled
                    readOnly
                    className="mt-1.5 h-10 rounded-xl"
                  />
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    Email is managed by authentication and can&apos;t be changed here.
                  </p>
                </div>

                <div>
                  <Label htmlFor="admin-phone">Phone number</Label>
                  <Input
                    id="admin-phone"
                    value={form.phone}
                    onChange={(event) => update("phone", event.target.value)}
                    placeholder="+880 1XXX-XXXXXX"
                    aria-invalid={Boolean(fieldErrors.phone)}
                    className="mt-1.5 h-10 rounded-xl"
                  />
                  <FieldError message={fieldErrors.phone} />
                </div>

                <div>
                  <Label htmlFor="admin-location">Location</Label>
                  <Input
                    id="admin-location"
                    value={form.location}
                    onChange={(event) => update("location", event.target.value)}
                    placeholder="Dhaka, Bangladesh"
                    aria-invalid={Boolean(fieldErrors.location)}
                    className="mt-1.5 h-10 rounded-xl"
                  />
                  <FieldError message={fieldErrors.location} />
                </div>

                <div>
                  <Label htmlFor="admin-gender">Gender (optional)</Label>
                  <NativeSelect
                    id="admin-gender"
                    value={form.gender}
                    onChange={(event) => update("gender", event.target.value)}
                    className="mt-1.5 w-full [&>select]:h-10 [&>select]:rounded-xl"
                  >
                    <NativeSelectOption value="">Not specified</NativeSelectOption>
                    {genderOptions.map((option) => (
                      <NativeSelectOption key={option.value} value={option.value}>
                        {option.label}
                      </NativeSelectOption>
                    ))}
                  </NativeSelect>
                </div>

                <div>
                  <Label htmlFor="admin-dob">Date of birth (optional)</Label>
                  <Input
                    id="admin-dob"
                    type="date"
                    value={form.dateOfBirth}
                    max={new Date().toISOString().slice(0, 10)}
                    onChange={(event) => update("dateOfBirth", event.target.value)}
                    aria-invalid={Boolean(fieldErrors.dateOfBirth)}
                    className="mt-1.5 h-10 rounded-xl"
                  />
                  <FieldError message={fieldErrors.dateOfBirth} />
                </div>

                <div className="sm:col-span-2">
                  <Label htmlFor="admin-bio">Bio / About</Label>
                  <Textarea
                    id="admin-bio"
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
                <Info label="Phone number" value={profile.phone ?? "Not added"} />
                <Info label="Location" value={profile.location ?? "Not added"} />
                <Info label="Gender" value={genderLabel(profile.gender)} />
                <Info label="Date of birth" value={formatDate(profile.dateOfBirth)} />
                <Info
                  className="sm:col-span-2"
                  label="Bio"
                  value={profile.bio ?? "No bio yet."}
                />
              </dl>
            </section>
          )}

          <aside className="h-fit rounded-2xl border border-border/70 bg-card p-5">
            <h2 className="font-heading text-base font-semibold text-ink">
              Account information
            </h2>
            <p className="mt-1 text-[11px] text-muted-foreground">
              These details are read-only.
            </p>

            <dl className="mt-4 flex flex-col gap-4">
              <div className="flex items-center justify-between gap-3">
                <dt className="flex items-center gap-2 text-sm text-muted-foreground">
                  <ShieldCheck className="size-4" /> Role
                </dt>
                <dd>
                  <Badge variant="outline" className="rounded-full capitalize">
                    {profile.role}
                  </Badge>
                </dd>
              </div>

              <div className="flex items-center justify-between gap-3">
                <dt className="flex items-center gap-2 text-sm text-muted-foreground">
                  <UserRound className="size-4" /> Status
                </dt>
                <dd>
                  <Badge
                    variant="outline"
                    className={cn(
                      "rounded-full capitalize",
                      profile.status === "blocked"
                        ? "border-destructive/25 bg-destructive/10 text-destructive"
                        : "border-emerald-500/25 bg-emerald-500/10 text-emerald-700"
                    )}
                  >
                    {profile.status}
                  </Badge>
                </dd>
              </div>

              <div className="flex items-center justify-between gap-3">
                <dt className="flex items-center gap-2 text-sm text-muted-foreground">
                  <CalendarDays className="size-4" /> Registered
                </dt>
                <dd className="text-sm text-ink">{formatDate(profile.createdAt)}</dd>
              </div>

              <div className="flex items-center justify-between gap-3">
                <dt className="flex items-center gap-2 text-sm text-muted-foreground">
                  <MapPin className="size-4" /> Location
                </dt>
                <dd className="max-w-40 truncate text-sm text-ink">
                  {profile.location ?? "Not added"}
                </dd>
              </div>
            </dl>
          </aside>
        </div>
      ) : null}
    </div>
  )
}
