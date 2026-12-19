import { SellerApplicationPanel } from "@/components/features/seller-application/seller-application-panel"

export default function BecomeSellerPage() {
  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      <div>
        <h1 className="font-heading text-2xl font-semibold tracking-[-0.03em] text-ink sm:text-3xl">
          Become a seller
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Apply to open your store on PIXELMART. Track your application status here.
        </p>
      </div>

      <SellerApplicationPanel />
    </div>
  )
}
