import {
  AppBar,
  Toolbar,
  IconButton,
  Box,
  Avatar,
  Tooltip,
  Menu,
  MenuItem,
  Divider,
  Typography,
  InputBase,
  Badge,
} from '@mui/material'
import { alpha } from '@mui/material/styles'
import MenuIcon from '@mui/icons-material/Menu'
import DarkModeIcon from '@mui/icons-material/DarkMode'
import LightModeIcon from '@mui/icons-material/LightMode'
import LogoutIcon from '@mui/icons-material/Logout'
import SearchIcon from '@mui/icons-material/Search'
import NotificationsIcon from '@mui/icons-material/Notifications'
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline'
import PhotoCameraIcon from '@mui/icons-material/PhotoCamera'
import { useState, useRef, type ReactElement, type ChangeEvent } from 'react'
import type { MouseEvent } from 'react'
import { useThemeStore } from '@/store/themeStore'
import { useAuthStore } from '@/store/authStore'
import { useLogout } from '@/hooks/useAuth'

interface Props {
  drawerWidth: number
  onMenuClick: () => void
}

const MAX_AVATAR_PX = 200
const AVATAR_QUALITY = 0.82

async function compressAvatar(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = (): void => reject(new Error('Error al leer el archivo'))
    reader.onload = (e: ProgressEvent<FileReader>): void => {
      const img = new Image()
      img.onerror = (): void => reject(new Error('Error al cargar la imagen'))
      img.onload = (): void => {
        const ratio = Math.min(MAX_AVATAR_PX / img.width, MAX_AVATAR_PX / img.height, 1)
        const canvas = document.createElement('canvas')
        canvas.width = Math.round(img.width * ratio)
        canvas.height = Math.round(img.height * ratio)
        const ctx = canvas.getContext('2d')
        if (ctx === null) { reject(new Error('Canvas no disponible')); return }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL('image/jpeg', AVATAR_QUALITY))
      }
      img.src = e.target?.result as string
    }
    reader.readAsDataURL(file)
  })
}

export function Topbar({ drawerWidth, onMenuClick }: Props): ReactElement {
  const { mode, toggleMode } = useThemeStore()
  const { user, setAvatarUrl } = useAuthStore()
  const logout = useLogout()
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleAvatarClick = (e: MouseEvent<HTMLButtonElement>): void => {
    setAnchorEl(e.currentTarget)
  }

  const handleMenuClose = (): void => {
    setAnchorEl(null)
  }

  const handleChangePicture = (): void => {
    handleMenuClose()
    fileInputRef.current?.click()
  }

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>): void => {
    const file = e.target.files?.[0]
    if (file === undefined) return
    e.target.value = ''
    compressAvatar(file)
      .then(setAvatarUrl)
      .catch(() => undefined)
  }

  const avatarLetter = user?.name?.charAt(0).toUpperCase()

  return (
    <AppBar
      position="fixed"
      elevation={0}
      sx={{
        width: { md: `calc(100% - ${drawerWidth}px)` },
        ml: { md: `${drawerWidth}px` },
        borderBottom: '1px solid',
        borderColor: 'divider',
        bgcolor: 'background.paper',
        color: 'text.primary',
        transition: 'width 0.22s ease, margin-left 0.22s ease',
      }}
    >
      <Toolbar sx={{ gap: 0.5 }}>
        <IconButton
          edge="start"
          onClick={onMenuClick}
          sx={{ mr: 1, display: { md: 'none' } }}
          aria-label="abrir menú"
        >
          <MenuIcon />
        </IconButton>

        {/* Search */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            bgcolor: 'action.hover',
            borderRadius: 1.5,
            px: 1.5,
            py: 0.75,
            gap: 1,
            width: { xs: 140, sm: 240 },
          }}
        >
          <SearchIcon sx={{ color: 'text.disabled', fontSize: '1.1rem', flexShrink: 0 }} />
          <InputBase
            placeholder="Buscar..."
            inputProps={{ 'aria-label': 'buscar' }}
            sx={{ fontSize: '0.875rem', width: '100%' }}
          />
        </Box>

        <Box sx={{ flexGrow: 1 }} />

        {/* Messages */}
        <Tooltip title="Mensajes">
          <IconButton aria-label="mensajes">
            <Badge badgeContent="9K" color="primary" max={9999}>
              <ChatBubbleOutlineIcon />
            </Badge>
          </IconButton>
        </Tooltip>

        {/* Language */}
        <Typography
          component="span"
          aria-label="idioma"
          sx={{
            fontSize: '1.25rem',
            lineHeight: 1,
            mx: 0.5,
            display: { xs: 'none', sm: 'block' },
            cursor: 'default',
            userSelect: 'none',
          }}
        >
          🇬🇧
        </Typography>

        {/* Notifications */}
        <Tooltip title="Notificaciones">
          <IconButton aria-label="notificaciones">
            <Badge badgeContent={3} color="error">
              <NotificationsIcon />
            </Badge>
          </IconButton>
        </Tooltip>

        {/* Dark / light toggle */}
        <Tooltip title={`Modo ${mode === 'light' ? 'oscuro' : 'claro'}`}>
          <IconButton onClick={toggleMode} aria-label="cambiar tema">
            {mode === 'light' ? <DarkModeIcon /> : <LightModeIcon />}
          </IconButton>
        </Tooltip>

        {/* User avatar */}
        <Tooltip title="Cuenta">
          <IconButton
            onClick={handleAvatarClick}
            aria-label="cuenta de usuario"
            sx={{ p: 0.5 }}
          >
            <Avatar
              src={user?.avatarUrl ?? undefined}
              sx={{
                width: 34,
                height: 34,
                bgcolor: 'primary.main',
                fontSize: '0.875rem',
                border: '2px solid',
                borderColor: (theme) => alpha(theme.palette.primary.main, 0.3),
              }}
            >
              {avatarLetter}
            </Avatar>
          </IconButton>
        </Tooltip>

        {/* Hidden file input for avatar upload */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          hidden
          onChange={handleFileChange}
          aria-hidden="true"
        />

        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleMenuClose}
          transformOrigin={{ horizontal: 'right', vertical: 'top' }}
          anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
          slotProps={{ paper: { sx: { minWidth: 200 } } }}
        >
          {/* User info header */}
          <Box sx={{ px: 2, py: 1.5, display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Avatar
              src={user?.avatarUrl ?? undefined}
              sx={{ width: 40, height: 40, bgcolor: 'primary.main', fontSize: '1rem' }}
            >
              {avatarLetter}
            </Avatar>
            <Box>
              <Typography variant="subtitle2" fontWeight={600}>
                {user?.name}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {user?.email}
              </Typography>
            </Box>
          </Box>

          <Divider />

          <MenuItem onClick={handleChangePicture}>
            <PhotoCameraIcon fontSize="small" sx={{ mr: 1, color: 'text.secondary' }} />
            Cambiar foto de perfil
          </MenuItem>

          <Divider />

          <MenuItem
            onClick={(): void => {
              logout.mutate()
              handleMenuClose()
            }}
            sx={{ color: 'error.main' }}
          >
            <LogoutIcon fontSize="small" sx={{ mr: 1 }} />
            Cerrar sesión
          </MenuItem>
        </Menu>
      </Toolbar>
    </AppBar>
  )
}
