import Grid from '@mui/material/Grid2'
import { Card, CardContent, CardHeader, Box, Typography } from '@mui/material'
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, LineChart, Line,
} from 'recharts'
import type { ReactElement } from 'react'
import { PageHeader } from '@/components/common/PageHeader'
import { LoadingState } from '@/components/common/LoadingState'
import { useRevenueChart, useCategorySales, useTopProducts } from '@/hooks/useAnalytics'
import { formatCurrencyCompact } from '@/utils/format'
import { APP_ROUTES } from '@/types/routes'
import type { TopProduct } from '@/types/analytics'

export function AnalyticsPage(): ReactElement {
  const { data: revenueData, isLoading: revenueLoading } = useRevenueChart('90d')
  const { data: categoryData, isLoading: categoryLoading } = useCategorySales()
  const { data: topProducts, isLoading: topLoading } = useTopProducts()

  return (
    <Box>
      <PageHeader
        title="Analíticas"
        subtitle="Métricas detalladas y tendencias de tu negocio"
        breadcrumbs={[
          { label: 'Dashboard', href: APP_ROUTES.DASHBOARD },
          { label: 'Analíticas' },
        ]}
      />

      <Grid container spacing={3}>
        <Grid size={{ xs: 12 }}>
          <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
            <CardHeader title="Ingresos vs Órdenes (90 días)" />
            <CardContent>
              {revenueLoading ? (
                <LoadingState />
              ) : (
                <ResponsiveContainer width="100%" height={320}>
                  <LineChart data={revenueData ?? []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.1)" />
                    <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                    <YAxis
                      yAxisId="left"
                      tickFormatter={formatCurrencyCompact}
                      tick={{ fontSize: 12 }}
                    />
                    <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 12 }} />
                    <Tooltip
                      formatter={(value: number, name: string): [string, string] =>
                        name === 'revenue'
                          ? [formatCurrencyCompact(value), 'Ingresos']
                          : [value.toLocaleString('es-MX'), 'Órdenes']
                      }
                    />
                    <Line
                      yAxisId="left"
                      type="monotone"
                      dataKey="revenue"
                      stroke="#1976d2"
                      strokeWidth={2}
                      dot={false}
                    />
                    <Line
                      yAxisId="right"
                      type="monotone"
                      dataKey="orders"
                      stroke="#9c27b0"
                      strokeWidth={2}
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
            <CardHeader title="Ventas por Categoría" />
            <CardContent>
              {categoryLoading ? (
                <LoadingState />
              ) : (
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={categoryData ?? []} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.1)" />
                    <XAxis type="number" tick={{ fontSize: 12 }} />
                    <YAxis
                      type="category"
                      dataKey="category"
                      width={110}
                      tick={{ fontSize: 12 }}
                    />
                    <Tooltip
                      formatter={(v: number): [string, string] => [
                        v.toLocaleString('es-MX'),
                        'Ventas',
                      ]}
                    />
                    <Bar dataKey="sales" fill="#1976d2" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
            <CardHeader title="Top 5 Productos" />
            <CardContent>
              {topLoading ? (
                <LoadingState />
              ) : (
                <Box>
                  {(topProducts ?? []).map(
                    (product: TopProduct, index: number): ReactElement => (
                      <Box
                        key={product.id}
                        sx={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          py: 1.5,
                          borderBottom:
                            index < (topProducts ?? []).length - 1 ? '1px solid' : 'none',
                          borderColor: 'divider',
                        }}
                      >
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                          <Typography
                            variant="caption"
                            sx={{
                              width: 24,
                              height: 24,
                              borderRadius: '50%',
                              bgcolor: 'primary.main',
                              color: 'white',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontWeight: 700,
                            }}
                          >
                            {index + 1}
                          </Typography>
                          <Box>
                            <Typography variant="body2" fontWeight={500}>
                              {product.name}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {product.sales} unidades
                            </Typography>
                          </Box>
                        </Box>
                        <Typography variant="body2" fontWeight={600} color="primary">
                          {formatCurrencyCompact(product.revenue)}
                        </Typography>
                      </Box>
                    ),
                  )}
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  )
}
