import { Skeleton } from "@/components/ui/skeleton"

export default function ProductDetailsLoading() {
  return (
    <main id="main" className="flex-1">
      <div className="shell py-8 md:py-12">
        <Skeleton className="h-4 w-48" />

        <div className="mt-6 grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
          <Skeleton className="aspect-square w-full rounded-[2rem]" />

          <div className="flex flex-col gap-3">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-56 rounded-2xl" />
            <Skeleton className="h-11 w-full rounded-full" />
            <Skeleton className="h-16 w-full rounded-2xl" />
          </div>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-[1.05fr_0.95fr]">
          <Skeleton className="h-40 w-full" />
          <Skeleton className="h-40 w-full" />
        </div>
      </div>
    </main>
  )
}
