"use client"

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react"

import Link from "next/link"

import {
  Camera,
  ExternalLink,
  Loader2,
  Package,
  Pencil,
  ShieldAlert,
  X,
} from "lucide-react"

import { FieldError } from "@/components/shared/field-error"
import { StarRating } from "@/components/shared/star-rating"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import type { ApiProfile, PublicApiProduct, PublicApiSeller } from "@/lib/api/client"
import { fetchProfile, saveProfile } from "@/lib/api/profile"
import { fetchPublicProducts } from "@/lib/api/public-products"
import { fetchPublicSeller } from "@/lib/api/public-sellers"
import { cn, formatDate, formatPrice, getInitials } from "@/lib/utils"
import { isValidImageUrl } from "@/lib/validation"

type ProfileForm = {
  name: string
  phone: string
  bio: string
  contactInfo: string
  image: string
}

type FieldErrors = Partial<Record<keyof ProfileForm, string>>

const MAX_IMAGE_BYTES = 5 * 1024 * 1024

function formFrom(profile: ApiProfile): ProfileForm {
  return {
    name: profile.name,
    phone: profile.phone ?? "",
    bio: profile.bio ?? "",
    contactInfo: profile.contactInfo ?? "",
    image: profile.image ?? "",
  }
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

export function SellerProfileView() {
  const [profile, setProfile] = useState<ApiProfile | null>(null)
  const [publicSeller, setPublicSeller] = useState<PublicApiSeller | null>(null)
  const [products, setProducts] = useState<PublicApiProduct[]>([])
  const [productTotal, setProductTotal] = useState(0)

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)

  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState<ProfileForm>({
    name: "",
    phone: "",
    bio: "",
    contactInfo: "",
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

        // The public view is exactly what visitors see.
        const [seller, productList] = await Promise.all([
          fetchPublicSeller(data.id).catch(() => null),
          fetchPublicProducts({ sellerId: data.id, limit: 24 }).catch(() => null),
        ])
        if (cancelled) return

        setPublicSeller(seller)
        setProducts(productList?.products ?? [])
        setProductTotal(productList?.meta.total ?? 0)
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
    if (form.contactInfo.length > 200) {
      next.contactInfo = "Contact information is too long."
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
        contactInfo: form.contactInfo.trim(),
        image: form.image.trim(),
      })
      setProfile(updated)
      setForm(formFrom(updated))
      setEditing(false)
      toast.add({ title: "Profile updated", type: "success" })
      // Refresh the public preview and approved products.
      setRefreshKey((key) => key + 1)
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
          Seller Profile
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Your storefront identity and the products buyers can see.
        </p>
      </div>

      {loading ? (
        <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
          <Skeleton className="h-72 w-full rounded-2xl" />
          <Skeleton className="h-72 w-full rounded-2xl" />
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
        <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
          <div className="flex flex-col gap-4">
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
                    <Label htmlFor="seller-name">Seller name</Label>
                    <Input
                      id="seller-name"
                      value={form.name}
                      onChange={(event) => update("name", event.target.value)}
                      aria-invalid={Boolean(fieldErrors.name)}
                      className="mt-1.5 h-10 rounded-xl"
                    />
                    <FieldError message={fieldErrors.name} />
                  </div>

                  <div>
                    <Label htmlFor="seller-email">Email</Label>
                    <Input
                      id="seller-email"
                      value={profile.email}
                      disabled
                      readOnly
                      className="mt-1.5 h-10 rounded-xl"
                    />
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      Managed by authentication - not editable here.
                    </p>
                  </div>

                  <div>
                    <Label htmlFor="seller-phone">Phone (private)</Label>
                    <Input
                      id="seller-phone"
                      value={form.phone}
                      onChange={(event) => update("phone", event.target.value)}
                      placeholder="+880 1XXX-XXXXXX"
                      aria-invalid={Boolean(fieldErrors.phone)}
                      className="mt-1.5 h-10 rounded-xl"
                    />
                    <FieldError message={fieldErrors.phone} />
                  </div>

                  <div>
                    <Label htmlFor="seller-contact">Contact information (public)</Label>
                    <Input
                      id="seller-contact"
                      value={form.contactInfo}
                      onChange={(event) => update("contactInfo", event.target.value)}
                      placeholder="support@yourstore.com"
                      aria-invalid={Boolean(fieldErrors.contactInfo)}
                      className="mt-1.5 h-10 rounded-xl"
                    />
                    <FieldError message={fieldErrors.contactInfo} />
                  </div>

                  <div className="sm:col-span-2">
                    <Label htmlFor="seller-bio">Bio</Label>
                    <Textarea
                      id="seller-bio"
                      value={form.bio}
                      onChange={(event) => update("bio", event.target.value)}
                      rows={4}
                      maxLength={500}
                      placeholder="Tell buyers about your store…"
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

                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="rounded-full"
                      onClick={startEditing}
                    >
                      <Pencil className="size-3.5" />
                      Edit profile
                    </Button>
                    <Link
                      href={`/sellers/${profile.id}`}
                      className={cn(
                        buttonVariants({ variant: "ghost", size: "sm", className: "rounded-full" })
                      )}
                    >
                      Public profile
                      <ExternalLink className="size-3.5" />
                    </Link>
                  </div>
                </div>

                <dl className="mt-6 grid gap-4 border-t pt-5 sm:grid-cols-2">
                  <Info label="Phone (private)" value={profile.phone ?? "Not added"} />
                  <Info
                    label="Public contact"
                    value={profile.contactInfo ?? "Not added"}
                  />
                  <Info label="Email (private)" value={profile.email} />
                  <Info
                    className="sm:col-span-2"
                    label="Bio"
                    value={profile.bio ?? "No bio yet."}
                  />
                </dl>
              </section>
            )}

            <section className="rounded-2xl border border-border/70 bg-card p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-heading text-base font-semibold text-ink">
                    Approved products
                  </h2>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Only these appear on your public profile.
                  </p>
                </div>
                <Badge variant="outline" className="rounded-full">
                  {productTotal}
                </Badge>
              </div>

              {products.length === 0 ? (
                <div className="mt-4 flex flex-col items-center gap-2 rounded-xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
                  <Package className="size-5 opacity-60" />
                  <p className="text-xs">
                    No approved products yet. They appear here after admin approval.
                  </p>
                </div>
              ) : (
                <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                  {products.map((product) => (
                    <li
                      key={product.id}
                      className="flex items-center gap-3 rounded-xl border border-border/70 p-3"
                    >
                      <div className="size-12 shrink-0 overflow-hidden rounded-lg bg-muted">
                        {product.images[0] ? (
                          // eslint-disable-next-line @next/next/no-img-element -- arbitrary seller image URL
                          <img
                            src={product.images[0]}
                            alt=""
                            className="size-full object-cover"
                          />
                        ) : (
                          <span className="flex size-full items-center justify-center text-muted-foreground">
                            <Package className="size-4" />
                          </span>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <Link
                          href={`/products/${product.id}`}
                          className="block truncate text-sm font-medium text-ink hover:underline"
                        >
                          {product.name}
                        </Link>
                        <p className="text-xs text-muted-foreground">
                          {product.category} ·{" "}
                          {formatPrice(product.discountPrice ?? product.price)}
                        </p>
                        <div className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                          <StarRating rating={product.ratingAverage} />
                          {product.ratingCount > 0 ? (
                            <span>{product.ratingAverage.toFixed(1)}</span>
                          ) : (
                            <span>No ratings</span>
                          )}
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          <aside className="h-fit rounded-2xl border border-border/70 bg-card p-5 lg:sticky lg:top-24">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-heading text-base font-semibold text-ink">
                Public profile
              </h2>
              <Link
                href={`/sellers/${profile.id}`}
                className="text-xs text-muted-foreground underline-offset-4 hover:text-ink hover:underline"
              >
                Open
              </Link>
            </div>
            <p className="mt-1 text-[11px] text-muted-foreground">
              Email and phone are never shown publicly.
            </p>

            <div className="mt-4 rounded-2xl border border-border/70 bg-background p-4">
              <Avatar className="size-12">
                {publicSeller?.image ? <AvatarImage src={publicSeller.image} alt="" /> : null}
                <AvatarFallback className="bg-ink text-sm font-semibold text-paper">
                  {getInitials(publicSeller?.name ?? profile.name)}
                </AvatarFallback>
              </Avatar>

              <p className="mt-3 font-medium text-ink">
                {publicSeller?.name ?? profile.name}
              </p>
              <p className="text-xs text-muted-foreground">
                Member since {formatDate(publicSeller?.memberSince)}
              </p>

              {publicSeller?.bio ? (
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                  {publicSeller.bio}
                </p>
              ) : (
                <p className="mt-2 text-xs text-muted-foreground/70">No bio yet.</p>
              )}

              {publicSeller?.contactInfo ? (
                <p className="mt-1.5 text-xs text-muted-foreground">
                  Contact: <span className="text-ink">{publicSeller.contactInfo}</span>
                </p>
              ) : null}
            </div>
          </aside>
        </div>
      ) : null}
    </div>
  )
}
