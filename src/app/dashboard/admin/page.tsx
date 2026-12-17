import { AdminProfileSummary } from "@/components/features/admin/admin-profile-summary"
import { AdminStatCards } from "@/components/features/admin/admin-stat-cards"
import { CategoryDistributionChart } from "@/components/features/admin/charts/category-distribution-chart"
import { MonthlySalesRevenueChart } from "@/components/features/admin/charts/monthly-sales-revenue-chart"
import { UserRegistrationsChart } from "@/components/features/admin/charts/user-registrations-chart"
import type {
  CategoryDistributionPoint,
  MonthlySalesRevenuePoint,
  UserRegistrationPoint,
} from "@/lib/admin/types"
import { getCurrentSession } from "@/lib/auth/session"

// The role check in the admin layout must finish before the overview renders.
export const instant = false

export default async function AdminDashboardPage() {
  const session = await getCurrentSession()
  const user = session?.user

  // Real data will come from the admin API. Until it is connected the charts
  // render an empty state instead of invented numbers.
  const monthlySalesRevenue: MonthlySalesRevenuePoint[] = []
  const userRegistrations: UserRegistrationPoint[] = []
  const categoryDistribution: CategoryDistributionPoint[] = []

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      <AdminProfileSummary name={user?.name} email={user?.email} image={user?.image} />

      <AdminStatCards />

      <MonthlySalesRevenueChart data={monthlySalesRevenue} />

      <div className="grid gap-3 sm:gap-4 lg:grid-cols-2">
        <UserRegistrationsChart data={userRegistrations} />
        <CategoryDistributionChart data={categoryDistribution} />
      </div>
    </div>
  )
}
