export const APP_ROUTES = {
  LOGIN: '/login',
  DASHBOARD: '/dashboard',
  PRODUCTS: '/products',
  ORDERS: '/orders',
  CUSTOMERS: '/customers',
  ANALYTICS: '/analytics',
} as const

export type AppRoute = (typeof APP_ROUTES)[keyof typeof APP_ROUTES]
