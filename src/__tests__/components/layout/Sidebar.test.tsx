import { describe, it, expect, vi } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { ThemeProvider, createTheme } from '@mui/material'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Sidebar } from '@/components/layout/Sidebar'

const theme = createTheme()
const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })

interface RenderOpts {
  initialPath?: string
  collapsed?: boolean
  onCollapse?: () => void
}

function renderSidebar({ initialPath = '/dashboard', collapsed = false, onCollapse = vi.fn() }: RenderOpts = {}) {
  return render(
    <QueryClientProvider client={client}>
      <ThemeProvider theme={theme}>
        <MemoryRouter initialEntries={[initialPath]}>
          <Sidebar
            drawerWidth={260}
            mobileOpen={false}
            onClose={vi.fn()}
            collapsed={collapsed}
            onCollapse={onCollapse}
          />
        </MemoryRouter>
      </ThemeProvider>
    </QueryClientProvider>,
  )
}

// ─── nav item labels ──────────────────────────────────────────────────────────
// Both temporary (mobileOpen=false, keepMounted) and permanent drawers render
// DrawerContent, so each label may appear twice in the DOM — use getAllByText.

describe('Sidebar — nav items', () => {
  const navItems = ['E-commerce', 'Analytics', 'User', 'Product', 'Order']

  it.each(navItems)('renders nav item "%s"', (label) => {
    renderSidebar()
    expect(screen.getAllByText(label).length).toBeGreaterThanOrEqual(1)
  })

  it('renders section headings when expanded', () => {
    renderSidebar()
    expect(screen.getAllByText('OVERVIEW').length).toBeGreaterThanOrEqual(1)
    expect(screen.getAllByText('MANAGEMENT').length).toBeGreaterThanOrEqual(1)
  })
})

// ─── active state ─────────────────────────────────────────────────────────────

describe('Sidebar — active state', () => {
  it('renders E-commerce nav button on /dashboard route', () => {
    renderSidebar({ initialPath: '/dashboard' })
    expect(screen.getAllByRole('button', { name: /e-commerce/i }).length).toBeGreaterThanOrEqual(1)
  })

  it('renders Analytics nav button on /analytics route', () => {
    renderSidebar({ initialPath: '/analytics' })
    expect(screen.getAllByRole('button', { name: /analytics/i }).length).toBeGreaterThanOrEqual(1)
  })
})

// ─── collapse ─────────────────────────────────────────────────────────────────

describe('Sidebar — collapse behavior', () => {
  it('section titles count drops when permanent drawer is collapsed', () => {
    renderSidebar({ collapsed: true })
    // temporary drawer always passes collapsed=false → still shows 1 copy,
    // permanent drawer passes collapsed=true → hides its section titles
    expect(screen.getAllByText('OVERVIEW').length).toBeLessThan(2)
  })

  it('calls onCollapse when collapse button is clicked', async () => {
    const onCollapse = vi.fn()
    renderSidebar({ collapsed: false, onCollapse })
    // two toggle buttons in DOM (one per DrawerContent) — click either
    const [firstToggle] = screen.getAllByLabelText(/toggle sidebar/i)
    await userEvent.click(firstToggle)
    expect(onCollapse).toHaveBeenCalledOnce()
  })
})

// ─── navigation ───────────────────────────────────────────────────────────────

describe('Sidebar — navigation', () => {
  it('items without a path have aria-disabled="true"', () => {
    renderSidebar()
    // Banking has no path → disabled in both drawer instances
    const bankingBtns = screen.getAllByRole('button', { name: /banking/i })
    expect(bankingBtns[0]).toHaveAttribute('aria-disabled', 'true')
  })
})
