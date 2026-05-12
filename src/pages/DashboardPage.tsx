import Grid from '@mui/material/Grid2'
import {
  Card,
  CardContent,
  CardHeader,
  Box,
  Typography,
  ToggleButton,
  ToggleButtonGroup,
  Button,
  Chip,
  Stack,
} from '@mui/material'
import { alpha } from '@mui/material/styles'
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart'
import AttachMoneyIcon from '@mui/icons-material/AttachMoney'
import TrendingUpIcon from '@mui/icons-material/TrendingUp'
import InventoryIcon from '@mui/icons-material/Inventory'
import WarningAmberIcon from '@mui/icons-material/WarningAmber'
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline'
import PeopleIcon from '@mui/icons-material/People'
import { useState, type ReactElement } from 'react'
import type { MouseEvent } from 'react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts'
import { MetricCard, type SparklinePoint } from '@/components/common/MetricCard'
import { LoadingState } from '@/components/common/LoadingState'
import { ErrorState } from '@/components/common/ErrorState'
import { useDashboardMetrics, useRevenueChart, useCategorySales } from '@/hooks/useAnalytics'
import { useAuthStore } from '@/store/authStore'
import { formatCurrencyCompact } from '@/utils/format'
import { CHART_PERIODS, type ChartPeriod } from '@/types/analytics'

const PIE_COLORS = ['#00AB55', '#3366FF', '#FFAB00', '#FF5630', '#7635DC'] as const satisfies readonly string[]

const PRIMARY_GREEN = '#00AB55'

export function DashboardPage(): ReactElement {
  const [period, setPeriod] = useState<ChartPeriod>('30d')

  const { user } = useAuthStore()

  const {
    data: metrics,
    isLoading: metricsLoading,
    isError: metricsError,
    refetch,
  } = useDashboardMetrics()

  const { data: revenueData, isLoading: revenueLoading } = useRevenueChart(period)
  const { data: categoryData, isLoading: categoryLoading } = useCategorySales()

  if (metricsLoading) return <LoadingState />
  if (metricsError) return <ErrorState onRetry={refetch} />

  const handlePeriodChange = (_event: MouseEvent<HTMLElement>, value: ChartPeriod | null): void => {
    if (value !== null) setPeriod(value)
  }

  const sparklineRevenue: readonly SparklinePoint[] = (revenueData ?? [])
    .slice(-10)
    .map((d) => ({ value: d.revenue }))

  const sparklineOrders: readonly SparklinePoint[] = (revenueData ?? [])
    .slice(-10)
    .map((d) => ({ value: d.orders }))

  const userName = user?.name ?? 'Usuario'
  const lowStock = metrics?.lowStockCount ?? 0

  return (
    <Box>
      {/* ── Hero Banner ─────────────────────────────────────────── */}
      <Grid container spacing={0} sx={{ mb: 3, borderRadius: 3, overflow: 'hidden' }}>
        {/* Left: Congratulations */}
        <Grid size={{ xs: 12, md: 7 }}>
          <Box
            sx={{
              bgcolor: 'background.paper',
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: { xs: '12px 12px 0 0', md: '12px 0 0 12px' },
              p: { xs: 3, md: 4 },
              height: '100%',
              minHeight: 180,
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            <Typography variant="h5" fontWeight={700} gutterBottom>
              ¡Felicitaciones, {userName}!
            </Typography>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ mb: 3, maxWidth: 340 }}
            >
              Mejor vendedor del mes. Has logrado un 57.6% más de ventas hoy.
            </Typography>
            <Button variant="contained" size="small" sx={{ borderRadius: 2 }}>
              Ver ahora
            </Button>

            {/* Decorative bar chart */}
            <Box
              sx={{
                position: 'absolute',
                right: 32,
                bottom: 0,
                display: { xs: 'none', sm: 'flex' },
                gap: 0.75,
                alignItems: 'flex-end',
                height: 90,
              }}
            >
              {[35, 55, 42, 75, 58, 88, 66, 80].map((h, i) => (
                <Box
                  key={i}
                  sx={{
                    width: 10,
                    height: `${h}%`,
                    bgcolor: PRIMARY_GREEN,
                    borderRadius: '4px 4px 0 0',
                    opacity: 0.12 + i * 0.08,
                  }}
                />
              ))}
            </Box>
          </Box>
        </Grid>

        {/* Right: Featured product (dark) */}
        <Grid size={{ xs: 12, md: 5 }}>
          <Box
            sx={{
              bgcolor: '#1C252E',
              borderRadius: { xs: '0 0 12px 12px', md: '0 12px 12px 0' },
              p: { xs: 3, md: 4 },
              height: '100%',
              minHeight: 180,
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <Chip
              label="NUEVO"
              size="small"
              sx={{
                bgcolor: alpha(PRIMARY_GREEN, 0.2),
                color: PRIMARY_GREEN,
                width: 'fit-content',
                mb: 1.5,
                fontSize: '0.65rem',
                fontWeight: 700,
                letterSpacing: '0.8px',
              }}
            />
            <Typography variant="h6" fontWeight={700} sx={{ color: '#fff', mb: 0.75 }}>
              Producto Destacado
            </Typography>
            <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.55)', mb: 2 }}>
              El artículo más vendido de la temporada con stock limitado.
            </Typography>
            <Button
              variant="outlined"
              size="small"
              sx={{
                borderRadius: 2,
                color: '#fff',
                borderColor: 'rgba(255,255,255,0.28)',
                width: 'fit-content',
                mt: 'auto',
                '&:hover': { borderColor: '#fff', bgcolor: 'rgba(255,255,255,0.08)' },
              }}
            >
              Comprar ahora
            </Button>
          </Box>
        </Grid>
      </Grid>

      {/* ── Metric Cards ────────────────────────────────────────── */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 4 }}>
          <MetricCard
            title="Productos Vendidos"
            value={metrics?.totalOrders ?? 0}
            change={metrics?.ordersChange}
            changeLabel="la semana pasada"
            icon={<ShoppingCartIcon />}
            iconColor={PRIMARY_GREEN}
            sparklineData={sparklineOrders}
            sparklineColor={PRIMARY_GREEN}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <MetricCard
            title="Balance Total"
            value={formatCurrencyCompact(metrics?.totalRevenue ?? 0)}
            change={metrics?.revenueChange}
            changeLabel="la semana pasada"
            icon={<AttachMoneyIcon />}
            iconColor="#FFAB00"
            sparklineData={sparklineRevenue}
            sparklineColor="#FFAB00"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <MetricCard
            title="Ganancia Neta"
            value={metrics?.totalCustomers ?? 0}
            change={metrics?.customersChange}
            changeLabel="la semana pasada"
            icon={<TrendingUpIcon />}
            iconColor="#FF5630"
            sparklineData={sparklineRevenue.map((p) => ({ value: Math.round(p.value * 0.35) }))}
            sparklineColor="#FF5630"
          />
        </Grid>
      </Grid>

      {/* ── Charts Row ──────────────────────────────────────────── */}
      <Grid container spacing={3}>
        {/* Sales by Category (donut) */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', height: '100%' }}>
            <CardHeader title="Ventas por Categoría" />
            <CardContent>
              {categoryLoading ? (
                <LoadingState />
              ) : (
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie
                      data={categoryData ?? []}
                      dataKey="sales"
                      nameKey="category"
                      cx="50%"
                      cy="45%"
                      innerRadius={60}
                      outerRadius={95}
                      paddingAngle={3}
                      label={({ percentage }: { percentage: number }): string =>
                        `${percentage.toFixed(0)}%`
                      }
                      labelLine={false}
                    >
                      {(categoryData ?? []).map((_, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={PIE_COLORS[index % PIE_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Legend iconType="circle" iconSize={8} />
                    <Tooltip
                      formatter={(v: number): [string, string] => [
                        v.toLocaleString('es-MX'),
                        'Ventas',
                      ]}
                    />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Yearly / Period Sales (bar chart) */}
        <Grid size={{ xs: 12, md: 5 }}>
          <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', height: '100%' }}>
            <CardHeader
              title="Ventas del Período"
              subheader={`Ingresos totales: ${formatCurrencyCompact(metrics?.totalRevenue ?? 0)}`}
              action={
                <ToggleButtonGroup
                  value={period}
                  exclusive
                  onChange={handlePeriodChange}
                  size="small"
                >
                  {CHART_PERIODS.map((p) => (
                    <ToggleButton key={p} value={p}>
                      {p}
                    </ToggleButton>
                  ))}
                </ToggleButtonGroup>
              }
            />
            <CardContent>
              {revenueLoading ? (
                <LoadingState />
              ) : (
                <ResponsiveContainer width="100%" height={240}>
                  <BarChart data={revenueData ?? []} barSize={8}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(145,158,171,0.2)" vertical={false} />
                    <XAxis
                      dataKey="date"
                      tick={{ fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tickFormatter={formatCurrencyCompact}
                      tick={{ fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      formatter={(v: number): [string, string] => [
                        formatCurrencyCompact(v),
                        'Ingresos',
                      ]}
                    />
                    <Bar dataKey="revenue" fill={PRIMARY_GREEN} radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Stock & Quick Stats (dark card) */}
        <Grid size={{ xs: 12, md: 3 }}>
          <Card
            elevation={0}
            sx={{ bgcolor: '#1C252E', border: 'none', height: '100%' }}
          >
            <CardHeader
              title={
                <Typography variant="subtitle1" fontWeight={700} sx={{ color: '#fff' }}>
                  Resumen Rápido
                </Typography>
              }
            />
            <CardContent>
              <Stack spacing={2}>
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.5,
                    p: 1.5,
                    borderRadius: 2,
                    bgcolor: alpha(PRIMARY_GREEN, 0.12),
                  }}
                >
                  <Box
                    sx={{
                      width: 38,
                      height: 38,
                      borderRadius: 1.5,
                      bgcolor: PRIMARY_GREEN,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <InventoryIcon sx={{ color: '#fff', fontSize: '1.1rem' }} />
                  </Box>
                  <Box>
                    <Typography variant="h6" fontWeight={700} sx={{ color: '#fff', lineHeight: 1 }}>
                      {metrics?.totalProducts ?? 0}
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.55)' }}>
                      Total productos
                    </Typography>
                  </Box>
                </Box>

                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.5,
                    p: 1.5,
                    borderRadius: 2,
                    bgcolor: alpha('#FFAB00', 0.12),
                  }}
                >
                  <Box
                    sx={{
                      width: 38,
                      height: 38,
                      borderRadius: 1.5,
                      bgcolor: '#FFAB00',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <WarningAmberIcon sx={{ color: '#fff', fontSize: '1.1rem' }} />
                  </Box>
                  <Box>
                    <Typography variant="h6" fontWeight={700} sx={{ color: '#fff', lineHeight: 1 }}>
                      {lowStock}
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.55)' }}>
                      Stock bajo
                    </Typography>
                  </Box>
                </Box>

                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.5,
                    p: 1.5,
                    borderRadius: 2,
                    bgcolor: alpha('#3366FF', 0.12),
                  }}
                >
                  <Box
                    sx={{
                      width: 38,
                      height: 38,
                      borderRadius: 1.5,
                      bgcolor: '#3366FF',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <PeopleIcon sx={{ color: '#fff', fontSize: '1.1rem' }} />
                  </Box>
                  <Box>
                    <Typography variant="h6" fontWeight={700} sx={{ color: '#fff', lineHeight: 1 }}>
                      {metrics?.totalCustomers ?? 0}
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.55)' }}>
                      Clientes activos
                    </Typography>
                  </Box>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                  {lowStock > 0 ? (
                    <WarningAmberIcon sx={{ color: '#FFAB00', fontSize: '1rem' }} />
                  ) : (
                    <CheckCircleOutlineIcon sx={{ color: PRIMARY_GREEN, fontSize: '1rem' }} />
                  )}
                  <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.55)' }}>
                    {lowStock > 0
                      ? `${lowStock} productos necesitan restock`
                      : 'Stock en niveles normales'}
                  </Typography>
                </Box>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  )
}
