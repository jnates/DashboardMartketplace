import { apiClient } from '@/lib/axios'
import { useAuthStore } from '@/store/authStore'
import { MOCK_USERS } from '@/mocks/authMocks'
import {
  MOCK_DASHBOARD_METRICS,
  MOCK_CATEGORY_SALES,
  MOCK_TOP_PRODUCTS,
  getMockRevenueData,
} from '@/mocks/analyticsMocks'
import type { ChartPeriod, DashboardMetrics, RevenueDataPoint, CategorySales, TopProduct } from '@/types/analytics'

function isMockSession(): boolean {
  const email = useAuthStore.getState().user?.email
  return email !== undefined && MOCK_USERS.some((m) => m.credentials.email === email)
}

export const analyticsService = {
  getDashboardMetrics: async (): Promise<DashboardMetrics> => {
    if (isMockSession()) return Promise.resolve(MOCK_DASHBOARD_METRICS)
    const { data } = await apiClient.get<DashboardMetrics>('/analytics/metrics')
    return data
  },

  getRevenueChart: async (period: ChartPeriod = '30d'): Promise<RevenueDataPoint[]> => {
    if (isMockSession()) return Promise.resolve([...getMockRevenueData(period)])
    const { data } = await apiClient.get<RevenueDataPoint[]>('/analytics/revenue', {
      params: { period },
    })
    return data
  },

  getCategorySales: async (): Promise<CategorySales[]> => {
    if (isMockSession()) return Promise.resolve([...MOCK_CATEGORY_SALES])
    const { data } = await apiClient.get<CategorySales[]>('/analytics/categories')
    return data
  },

  getTopProducts: async (limit: number = 5): Promise<TopProduct[]> => {
    if (isMockSession()) return Promise.resolve([...MOCK_TOP_PRODUCTS].slice(0, limit))
    const { data } = await apiClient.get<TopProduct[]>('/analytics/top-products', {
      params: { limit },
    })
    return data
  },
}
