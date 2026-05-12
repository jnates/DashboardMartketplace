import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ProductsPage } from '@/pages/ProductsPage'
import { renderWithProviders } from '@/test/utils/renderWithProviders'
import type { ReactNode } from 'react'

vi.mock('@mui/x-data-grid', () => ({
  DataGrid: (props: {
    loading: boolean
    rows: Record<string, unknown>[]
    columns: Array<{ field: string; renderCell?: (p: { row: Record<string, unknown>; value: unknown }) => unknown }>
    onPaginationModelChange?: (m: { page: number; pageSize: number }) => void
  }) => {
    const { loading, rows, columns } = props
    return (
      <div data-testid="data-grid" data-loading={String(loading)} data-rows={rows.length}>
        {rows.map((row, rIdx) => (
          <div key={rIdx} data-testid="grid-row">
            {columns.map((col, cIdx) =>
              col.renderCell ? (
                <span key={cIdx}>{col.renderCell({ row, value: row[col.field] }) as ReactNode}</span>
              ) : null,
            )}
          </div>
        ))}
        <button onClick={() => props.onPaginationModelChange?.({ page: 1, pageSize: 25 })} data-testid="paginate" />
      </div>
    )
  },
}))

vi.mock('@/hooks/useProducts', () => ({
  useProducts:      vi.fn(),
  useDeleteProduct: vi.fn(),
}))

import { useProducts, useDeleteProduct } from '@/hooks/useProducts'

const PAGE_EMPTY = { data: [], total: 0, page: 1, limit: 10, totalPages: 0 }
const PAGE_DATA = {
  data: [
    { id: 'p-1', sku: 'SKU-001', name: 'Camiseta', category: 'Ropa',    price: 29.99, stock: 50, isActive: true  },
    { id: 'p-2', sku: 'SKU-002', name: 'Tenis',    category: 'Calzado', price: 99.99, stock:  5, isActive: false },
  ],
  total: 2,
  page: 1,
  limit: 10,
  totalPages: 1,
}

const deleteMutate = vi.fn()

beforeEach(() => {
  vi.clearAllMocks()
  vi.mocked(useProducts).mockReturnValue({ data: PAGE_EMPTY, isLoading: false } as never)
  vi.mocked(useDeleteProduct).mockReturnValue({ mutate: deleteMutate } as never)
})

// ─── render ───────────────────────────────────────────────────────────────────

describe('ProductsPage — render', () => {
  it('renders page header title', () => {
    renderWithProviders(<ProductsPage />)
    expect(screen.getByRole('heading', { name: 'Productos' })).toBeInTheDocument()
  })

  it('renders add button', () => {
    renderWithProviders(<ProductsPage />)
    expect(screen.getByRole('button', { name: /nuevo producto/i })).toBeInTheDocument()
  })

  it('renders search input', () => {
    renderWithProviders(<ProductsPage />)
    expect(screen.getByPlaceholderText(/buscar productos/i)).toBeInTheDocument()
  })

  it('renders the DataGrid', () => {
    renderWithProviders(<ProductsPage />)
    expect(screen.getByTestId('data-grid')).toBeInTheDocument()
  })
})

// ─── loading state ────────────────────────────────────────────────────────────

describe('ProductsPage — loading', () => {
  it('passes loading=true to DataGrid when isLoading', () => {
    vi.mocked(useProducts).mockReturnValue({ data: undefined, isLoading: true } as never)
    renderWithProviders(<ProductsPage />)
    expect(screen.getByTestId('data-grid')).toHaveAttribute('data-loading', 'true')
  })
})

// ─── data rendering (exercises renderCell + buildColumns) ────────────────────

describe('ProductsPage — with data', () => {
  it('renders formatted price via renderCell', () => {
    vi.mocked(useProducts).mockReturnValue({ data: PAGE_DATA, isLoading: false } as never)
    renderWithProviders(<ProductsPage />)
    expect(screen.getByTestId('data-grid')).toHaveAttribute('data-rows', '2')
    expect(screen.getByText('$29.99')).toBeInTheDocument()
  })

  it('renders stock chips via renderCell', () => {
    vi.mocked(useProducts).mockReturnValue({ data: PAGE_DATA, isLoading: false } as never)
    renderWithProviders(<ProductsPage />)
    // stock=50 (normal chip) and stock=5 (warning chip)
    expect(screen.getByText('50')).toBeInTheDocument()
    expect(screen.getByText('5')).toBeInTheDocument()
  })

  it('renders active/inactive status chips via renderCell', () => {
    vi.mocked(useProducts).mockReturnValue({ data: PAGE_DATA, isLoading: false } as never)
    renderWithProviders(<ProductsPage />)
    expect(screen.getByText('Activo')).toBeInTheDocument()
    expect(screen.getByText('Inactivo')).toBeInTheDocument()
  })
})

// ─── search interaction ───────────────────────────────────────────────────────

describe('ProductsPage — search', () => {
  it('updates search field on type', async () => {
    renderWithProviders(<ProductsPage />)
    const input = screen.getByPlaceholderText(/buscar productos/i)
    await userEvent.type(input, 'Cami')
    expect(input).toHaveValue('Cami')
  })
})

// ─── pagination ───────────────────────────────────────────────────────────────

describe('ProductsPage — pagination', () => {
  it('triggers hook re-call when pagination model changes', async () => {
    renderWithProviders(<ProductsPage />)
    await userEvent.click(screen.getByTestId('paginate'))
    expect(useProducts).toHaveBeenCalled()
  })
})

// ─── delete ───────────────────────────────────────────────────────────────────

describe('ProductsPage — delete', () => {
  it('calls deleteProduct.mutate when user confirms delete', async () => {
    vi.mocked(useProducts).mockReturnValue({ data: PAGE_DATA, isLoading: false } as never)
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    renderWithProviders(<ProductsPage />)
    // the actions renderCell renders Eliminar IconButton in the DOM via our rendering mock
    const deleteButtons = screen.getAllByRole('button', { name: /eliminar/i })
    await userEvent.click(deleteButtons[0])
    expect(window.confirm).toHaveBeenCalledWith('¿Estás seguro de eliminar este producto?')
    expect(deleteMutate).toHaveBeenCalledWith('p-1')
  })

  it('does NOT call deleteProduct.mutate when user cancels delete', async () => {
    vi.mocked(useProducts).mockReturnValue({ data: PAGE_DATA, isLoading: false } as never)
    vi.spyOn(window, 'confirm').mockReturnValue(false)
    renderWithProviders(<ProductsPage />)
    const deleteButtons = screen.getAllByRole('button', { name: /eliminar/i })
    await userEvent.click(deleteButtons[0])
    expect(deleteMutate).not.toHaveBeenCalled()
  })
})
