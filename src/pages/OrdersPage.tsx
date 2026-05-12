import {
  Box,
  TextField,
  InputAdornment,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
} from '@mui/material'
import { DataGrid, type GridColDef, type GridRenderCellParams } from '@mui/x-data-grid'
import SearchIcon from '@mui/icons-material/Search'
import { useState, type ReactElement, type ChangeEvent } from 'react'
import type { SelectChangeEvent } from '@mui/material'
import { PageHeader } from '@/components/common/PageHeader'
import { StatusChip } from '@/components/common/StatusChip'
import { useOrders } from '@/hooks/useOrders'
import { formatCurrency, formatDateTime } from '@/utils/format'
import { APP_ROUTES } from '@/types/routes'
import type { Order, OrderStatus } from '@/types/order'

interface StatusOption {
  readonly value: OrderStatus | ''
  readonly label: string
}

const STATUS_OPTIONS: readonly StatusOption[] = [
  { value: '', label: 'Todos los estados' },
  { value: 'pending', label: 'Pendiente' },
  { value: 'processing', label: 'Procesando' },
  { value: 'shipped', label: 'Enviado' },
  { value: 'delivered', label: 'Entregado' },
  { value: 'cancelled', label: 'Cancelado' },
] as const

const columns: GridColDef<Order>[] = [
  { field: 'orderNumber', headerName: '# Orden', width: 130 },
  { field: 'customerName', headerName: 'Cliente', flex: 1, minWidth: 180 },
  { field: 'customerEmail', headerName: 'Email', flex: 1, minWidth: 200 },
  {
    field: 'status',
    headerName: 'Estado',
    width: 140,
    renderCell: ({ value }: GridRenderCellParams<Order, OrderStatus>): ReactElement | null =>
      value ? <StatusChip status={value} /> : null,
  },
  {
    field: 'total',
    headerName: 'Total',
    width: 130,
    renderCell: ({ value }: GridRenderCellParams<Order, number>): string =>
      formatCurrency(value ?? 0),
  },
  {
    field: 'createdAt',
    headerName: 'Fecha',
    width: 180,
    renderCell: ({ value }: GridRenderCellParams<Order, string>): string =>
      value ? formatDateTime(value) : '',
  },
]

export function OrdersPage(): ReactElement {
  const [search, setSearch] = useState<string>('')
  const [status, setStatus] = useState<OrderStatus | ''>('')
  const [page, setPage] = useState<number>(0)
  const [pageSize, setPageSize] = useState<number>(10)

  const { data, isLoading } = useOrders({
    search: search || undefined,
    status: status || undefined,
    page: page + 1,
    limit: pageSize,
  })

  const handleSearchChange = (e: ChangeEvent<HTMLInputElement>): void => {
    setSearch(e.target.value)
  }

  const handleStatusChange = (e: SelectChangeEvent<OrderStatus | ''>): void => {
    setStatus(e.target.value as OrderStatus | '')
  }

  return (
    <Box>
      <PageHeader
        title="Órdenes"
        subtitle="Seguimiento y gestión de pedidos"
        breadcrumbs={[
          { label: 'Dashboard', href: APP_ROUTES.DASHBOARD },
          { label: 'Órdenes' },
        ]}
      />

      <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
        <TextField
          placeholder="Buscar por orden o cliente..."
          value={search}
          onChange={handleSearchChange}
          size="small"
          sx={{ width: 300 }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" />
              </InputAdornment>
            ),
          }}
        />
        <FormControl size="small" sx={{ minWidth: 200 }}>
          <InputLabel>Estado</InputLabel>
          <Select<OrderStatus | ''>
            value={status}
            onChange={handleStatusChange}
            label="Estado"
          >
            {STATUS_OPTIONS.map((opt) => (
              <MenuItem key={opt.value} value={opt.value}>
                {opt.label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>

      <DataGrid
        rows={data?.data ?? []}
        columns={columns}
        rowCount={data?.total ?? 0}
        loading={isLoading}
        paginationMode="server"
        paginationModel={{ page, pageSize }}
        onPaginationModelChange={({ page: p, pageSize: ps }): void => {
          setPage(p)
          setPageSize(ps)
        }}
        pageSizeOptions={[10, 25, 50]}
        disableRowSelectionOnClick
        autoHeight
        sx={{
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: 3,
          '& .MuiDataGrid-cell': { borderColor: 'divider' },
        }}
      />
    </Box>
  )
}
