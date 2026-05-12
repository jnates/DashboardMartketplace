import {
  Box,
  Button,
  TextField,
  InputAdornment,
  Chip,
  IconButton,
  Tooltip,
} from '@mui/material'
import { DataGrid, type GridColDef, type GridRenderCellParams } from '@mui/x-data-grid'
import SearchIcon from '@mui/icons-material/Search'
import AddIcon from '@mui/icons-material/Add'
import EditIcon from '@mui/icons-material/Edit'
import DeleteIcon from '@mui/icons-material/Delete'
import { useState, type ReactElement, type ChangeEvent } from 'react'
import { PageHeader } from '@/components/common/PageHeader'
import { useProducts, useDeleteProduct } from '@/hooks/useProducts'
import { formatCurrency } from '@/utils/format'
import { APP_ROUTES } from '@/types/routes'
import type { Product } from '@/types/product'

const buildColumns = (onDelete: (id: string) => void): GridColDef<Product>[] => [
  { field: 'sku', headerName: 'SKU', width: 110 },
  { field: 'name', headerName: 'Producto', flex: 1, minWidth: 200 },
  { field: 'category', headerName: 'Categoría', width: 140 },
  {
    field: 'price',
    headerName: 'Precio',
    width: 120,
    renderCell: ({ value }: GridRenderCellParams<Product, number>): string =>
      formatCurrency(value ?? 0),
  },
  {
    field: 'stock',
    headerName: 'Stock',
    width: 100,
    renderCell: ({ value }: GridRenderCellParams<Product, number>): ReactElement => (
      <Chip
        label={value}
        size="small"
        color={(value ?? 0) < 10 ? 'warning' : 'default'}
        variant="outlined"
      />
    ),
  },
  {
    field: 'isActive',
    headerName: 'Estado',
    width: 110,
    renderCell: ({ value }: GridRenderCellParams<Product, boolean>): ReactElement => (
      <Chip
        label={value ? 'Activo' : 'Inactivo'}
        size="small"
        color={value ? 'success' : 'default'}
        variant="outlined"
      />
    ),
  },
  {
    field: 'actions',
    headerName: 'Acciones',
    width: 110,
    sortable: false,
    renderCell: ({ row }: GridRenderCellParams<Product>): ReactElement => (
      <Box>
        <Tooltip title="Editar">
          <IconButton size="small" color="primary">
            <EditIcon fontSize="small" />
          </IconButton>
        </Tooltip>
        <Tooltip title="Eliminar">
          <IconButton
            size="small"
            color="error"
            onClick={(): void => { onDelete(row.id) }}
          >
            <DeleteIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </Box>
    ),
  },
]

export function ProductsPage(): ReactElement {
  const [search, setSearch] = useState<string>('')
  const [page, setPage] = useState<number>(0)
  const [pageSize, setPageSize] = useState<number>(10)

  const { data, isLoading } = useProducts({
    search: search || undefined,
    page: page + 1,
    limit: pageSize,
  })

  const deleteProduct = useDeleteProduct()

  const handleDelete = (id: string): void => {
    if (window.confirm('¿Estás seguro de eliminar este producto?')) {
      deleteProduct.mutate(id)
    }
  }

  const handleSearchChange = (e: ChangeEvent<HTMLInputElement>): void => {
    setSearch(e.target.value)
  }

  return (
    <Box>
      <PageHeader
        title="Productos"
        subtitle="Gestión del catálogo de productos"
        breadcrumbs={[
          { label: 'Dashboard', href: APP_ROUTES.DASHBOARD },
          { label: 'Productos' },
        ]}
        action={
          <Button variant="contained" startIcon={<AddIcon />}>
            Nuevo Producto
          </Button>
        }
      />

      <Box sx={{ mb: 2 }}>
        <TextField
          placeholder="Buscar productos..."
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
      </Box>

      <DataGrid
        rows={data?.data ?? []}
        columns={buildColumns(handleDelete)}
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
          '& .MuiDataGrid-columnHeaders': { bgcolor: 'background.paper' },
        }}
      />
    </Box>
  )
}
