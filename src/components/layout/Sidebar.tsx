import {
  Drawer,
  Box,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  IconButton,
  Tooltip,
} from '@mui/material'
import { alpha } from '@mui/material/styles'
import DashboardIcon from '@mui/icons-material/Dashboard'
import InventoryIcon from '@mui/icons-material/Inventory'
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart'
import PeopleIcon from '@mui/icons-material/People'
import BarChartIcon from '@mui/icons-material/BarChart'
import AccountBalanceIcon from '@mui/icons-material/AccountBalance'
import EventIcon from '@mui/icons-material/Event'
import FolderIcon from '@mui/icons-material/Folder'
import SchoolIcon from '@mui/icons-material/School'
import ReceiptIcon from '@mui/icons-material/Receipt'
import ArticleIcon from '@mui/icons-material/Article'
import WorkIcon from '@mui/icons-material/Work'
import PhoneAndroidIcon from '@mui/icons-material/PhoneAndroid'
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft'
import ChevronRightIcon from '@mui/icons-material/ChevronRight'
import { useLocation, useNavigate } from 'react-router-dom'
import type { ReactElement } from 'react'
import { APP_ROUTES, type AppRoute } from '@/types/routes'

interface NavItem {
  readonly label: string
  readonly path?: AppRoute
  readonly icon: ReactElement
}

interface NavSection {
  readonly title: string
  readonly items: readonly NavItem[]
}

const NAV_SECTIONS: readonly NavSection[] = [
  {
    title: 'OVERVIEW',
    items: [
      { label: 'App',        icon: <PhoneAndroidIcon />,   path: undefined               },
      { label: 'E-commerce', icon: <DashboardIcon />,      path: APP_ROUTES.DASHBOARD    },
      { label: 'Analytics',  icon: <BarChartIcon />,       path: APP_ROUTES.ANALYTICS    },
      { label: 'Banking',    icon: <AccountBalanceIcon />, path: undefined               },
      { label: 'Booking',    icon: <EventIcon />,          path: undefined               },
      { label: 'File',       icon: <FolderIcon />,         path: undefined               },
      { label: 'Course',     icon: <SchoolIcon />,         path: undefined               },
    ],
  },
  {
    title: 'MANAGEMENT',
    items: [
      { label: 'User',    icon: <PeopleIcon />,       path: APP_ROUTES.CUSTOMERS },
      { label: 'Product', icon: <InventoryIcon />,    path: APP_ROUTES.PRODUCTS  },
      { label: 'Order',   icon: <ShoppingCartIcon />, path: APP_ROUTES.ORDERS    },
      { label: 'Invoice', icon: <ReceiptIcon />,      path: undefined            },
      { label: 'Blog',    icon: <ArticleIcon />,      path: undefined            },
      { label: 'Job',     icon: <WorkIcon />,         path: undefined            },
    ],
  },
]

const PRIMARY_GREEN = '#00AB55'

interface SidebarProps {
  drawerWidth: number
  mobileOpen: boolean
  onClose: () => void
  collapsed: boolean
  onCollapse: () => void
}

interface DrawerContentProps {
  collapsed: boolean
  onCollapse: () => void
}

function DrawerContent({ collapsed, onCollapse }: DrawerContentProps): ReactElement {
  const location = useLocation()
  const navigate = useNavigate()

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
      {/* Logo */}
      <Box
        sx={{
          px: collapsed ? 1.5 : 2.5,
          py: 2.5,
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          minHeight: 64,
        }}
      >
        <Box
          sx={{
            width: 36,
            height: 36,
            borderRadius: '50%',
            bgcolor: 'primary.main',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <Typography sx={{ color: '#fff', fontWeight: 800, fontSize: '1rem', lineHeight: 1 }}>
            N.
          </Typography>
        </Box>

        {!collapsed && (
          <Box>
            <Typography variant="body2" fontWeight={700} lineHeight={1.3}>
              Team 1
            </Typography>
            <Box
              component="span"
              sx={{
                fontSize: '0.65rem',
                fontWeight: 600,
                bgcolor: alpha(PRIMARY_GREEN, 0.12),
                color: 'primary.main',
                px: 0.8,
                py: 0.15,
                borderRadius: 0.75,
              }}
            >
              Free
            </Box>
          </Box>
        )}
      </Box>

      {/* Nav sections */}
      <Box sx={{ flexGrow: 1, overflowY: 'auto', overflowX: 'hidden', px: 1 }}>
        {NAV_SECTIONS.map((section) => (
          <Box key={section.title} sx={{ mb: 0.5 }}>
            {!collapsed && (
              <Typography
                sx={{
                  px: 1.5,
                  pt: 1.5,
                  pb: 0.5,
                  display: 'block',
                  fontSize: '0.65rem',
                  fontWeight: 700,
                  color: 'text.disabled',
                  letterSpacing: '1.1px',
                  textTransform: 'uppercase',
                }}
              >
                {section.title}
              </Typography>
            )}
            {collapsed && <Box sx={{ my: 0.75, mx: 1.5, borderTop: '1px solid', borderColor: 'divider' }} />}

            <List disablePadding>
              {section.items.map(({ label, icon, path }) => {
                const isActive = path !== undefined && location.pathname === path
                const isDisabled = path === undefined

                const button = (
                  <ListItemButton
                    onClick={(): void => {
                      if (path !== undefined) navigate(path)
                    }}
                    disabled={isDisabled}
                    sx={{
                      borderRadius: 1.5,
                      mb: 0.25,
                      minHeight: 44,
                      justifyContent: collapsed ? 'center' : 'flex-start',
                      px: collapsed ? 1.5 : 2,
                      color: isActive ? 'primary.main' : 'text.secondary',
                      bgcolor: isActive ? alpha(PRIMARY_GREEN, 0.08) : 'transparent',
                      '&:hover': {
                        bgcolor: isActive ? alpha(PRIMARY_GREEN, 0.12) : 'action.hover',
                      },
                      '&.Mui-disabled': {
                        opacity: 0.4,
                      },
                    }}
                  >
                    <ListItemIcon
                      sx={{
                        minWidth: 0,
                        mr: collapsed ? 0 : 2,
                        color: isActive ? 'primary.main' : 'inherit',
                        '& svg': { fontSize: '1.25rem' },
                      }}
                    >
                      {icon}
                    </ListItemIcon>
                    {!collapsed && (
                      <ListItemText
                        primary={label}
                        primaryTypographyProps={{
                          fontSize: '0.875rem',
                          fontWeight: isActive ? 600 : 400,
                        }}
                      />
                    )}
                  </ListItemButton>
                )

                return (
                  <ListItem key={label} disablePadding>
                    {collapsed && !isDisabled ? (
                      <Tooltip title={label} placement="right">
                        {button}
                      </Tooltip>
                    ) : (
                      button
                    )}
                  </ListItem>
                )
              })}
            </List>
          </Box>
        ))}
      </Box>

      {/* Collapse toggle */}
      <Box
        sx={{
          p: 1,
          borderTop: '1px solid',
          borderColor: 'divider',
          display: 'flex',
          justifyContent: collapsed ? 'center' : 'flex-end',
        }}
      >
        <IconButton size="small" onClick={onCollapse} aria-label="toggle sidebar">
          {collapsed ? <ChevronRightIcon fontSize="small" /> : <ChevronLeftIcon fontSize="small" />}
        </IconButton>
      </Box>
    </Box>
  )
}

export function Sidebar({
  drawerWidth,
  mobileOpen,
  onClose,
  collapsed,
  onCollapse,
}: SidebarProps): ReactElement {
  return (
    <Box component="nav" sx={{ width: { md: drawerWidth }, flexShrink: { md: 0 } }}>
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onClose}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': { width: 260, boxSizing: 'border-box' },
        }}
      >
        <DrawerContent collapsed={false} onCollapse={onCollapse} />
      </Drawer>

      <Drawer
        variant="permanent"
        sx={{
          display: { xs: 'none', md: 'block' },
          '& .MuiDrawer-paper': {
            width: drawerWidth,
            boxSizing: 'border-box',
            borderRight: '1px solid',
            borderColor: 'divider',
            transition: 'width 0.22s ease',
            overflowX: 'hidden',
          },
        }}
        open
      >
        <DrawerContent collapsed={collapsed} onCollapse={onCollapse} />
      </Drawer>
    </Box>
  )
}
