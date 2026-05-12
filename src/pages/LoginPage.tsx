import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  Box,
  TextField,
  Button,
  Typography,
  Alert,
  InputAdornment,
  IconButton,
  Divider,
  Stack,
  Chip,
} from '@mui/material'
import { alpha } from '@mui/material/styles'
import VisibilityIcon from '@mui/icons-material/Visibility'
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import TrendingUpIcon from '@mui/icons-material/TrendingUp'
import { useState, type ReactElement } from 'react'
import { useLogin } from '@/hooks/useAuth'
import type { LoginCredentials } from '@/types/auth'

const PRIMARY_GREEN = '#00AB55'

const loginSchema: z.ZodType<LoginCredentials> = z.object({
  email: z.string().email('Email inválido').min(1, 'El email es requerido'),
  password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres'),
})

const FEATURES: readonly string[] = [
  'Gestión de inventario en tiempo real',
  'Analítica avanzada de ventas y clientes',
  'Control total de órdenes y facturación',
]

const BAR_HEIGHTS: readonly number[] = [28, 46, 36, 66, 50, 78, 58, 72, 54, 88]

interface DemoCredential {
  readonly email: string
  readonly role: string
}

const DEMO_CREDENTIALS: readonly DemoCredential[] = [
  { email: 'nates@mock.com',       role: 'Admin'   },
  { email: 'miguecampo@mock.com',  role: 'Manager' },
]

export function LoginPage(): ReactElement {
  const [showPassword, setShowPassword] = useState<boolean>(false)
  const login = useLogin()

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginCredentials>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  })

  const onSubmit = (data: LoginCredentials): void => {
    login.mutate(data)
  }

  const togglePassword = (): void => {
    setShowPassword((prev) => !prev)
  }

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>

      {/* ── Left Panel — branding ──────────────────────────────── */}
      <Box
        sx={{
          display: { xs: 'none', md: 'flex' },
          width: '58%',
          bgcolor: '#161C24',
          flexDirection: 'column',
          justifyContent: 'space-between',
          p: 6,
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Decorative blobs */}
        <Box
          sx={{
            position: 'absolute',
            width: 420,
            height: 420,
            borderRadius: '50%',
            bgcolor: alpha(PRIMARY_GREEN, 0.11),
            filter: 'blur(90px)',
            top: -140,
            right: -100,
            pointerEvents: 'none',
          }}
        />
        <Box
          sx={{
            position: 'absolute',
            width: 320,
            height: 320,
            borderRadius: '50%',
            bgcolor: alpha('#3366FF', 0.09),
            filter: 'blur(70px)',
            bottom: 60,
            left: -80,
            pointerEvents: 'none',
          }}
        />

        {/* Logo */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, position: 'relative', zIndex: 1 }}>
          <Box
            sx={{
              width: 44,
              height: 44,
              borderRadius: '50%',
              bgcolor: PRIMARY_GREEN,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Typography sx={{ color: '#fff', fontWeight: 800, fontSize: '1.1rem', lineHeight: 1 }}>
              N.
            </Typography>
          </Box>
          <Typography variant="h6" sx={{ color: '#fff', fontWeight: 700 }}>
            E-Commerce Pro
          </Typography>
        </Box>

        {/* Main copy */}
        <Box sx={{ position: 'relative', zIndex: 1 }}>
          <Chip
            icon={<TrendingUpIcon sx={{ color: `${PRIMARY_GREEN} !important`, fontSize: '0.9rem' }} />}
            label="+57.6% en ventas este mes"
            size="small"
            sx={{
              mb: 3,
              bgcolor: alpha(PRIMARY_GREEN, 0.15),
              color: PRIMARY_GREEN,
              fontWeight: 600,
              fontSize: '0.75rem',
              border: `1px solid ${alpha(PRIMARY_GREEN, 0.3)}`,
            }}
          />

          <Typography
            variant="h3"
            sx={{ color: '#fff', fontWeight: 800, lineHeight: 1.18, mb: 2 }}
          >
            Tu panel de control para el éxito digital
          </Typography>

          <Typography
            variant="body1"
            sx={{ color: 'rgba(255,255,255,0.55)', mb: 4, maxWidth: 420, lineHeight: 1.7 }}
          >
            Gestiona tu tienda, analiza el rendimiento y toma decisiones con datos en tiempo real.
          </Typography>

          <Stack spacing={1.75}>
            {FEATURES.map((feat) => (
              <Box key={feat} sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <CheckCircleIcon sx={{ color: PRIMARY_GREEN, fontSize: '1.1rem', flexShrink: 0 }} />
                <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.8)' }}>
                  {feat}
                </Typography>
              </Box>
            ))}
          </Stack>

          {/* Decorative bar chart */}
          <Box
            sx={{
              mt: 5,
              display: 'flex',
              gap: 0.75,
              alignItems: 'flex-end',
              height: 68,
            }}
          >
            {BAR_HEIGHTS.map((h, i) => (
              <Box
                key={i}
                sx={{
                  flex: 1,
                  height: `${h}%`,
                  bgcolor: i === BAR_HEIGHTS.length - 1
                    ? PRIMARY_GREEN
                    : alpha(PRIMARY_GREEN, 0.18 + i * 0.07),
                  borderRadius: '4px 4px 0 0',
                  transition: 'height 0.3s ease',
                }}
              />
            ))}
          </Box>
        </Box>

        {/* Footer */}
        <Typography
          variant="caption"
          sx={{ color: 'rgba(255,255,255,0.3)', position: 'relative', zIndex: 1 }}
        >
          © 2025 E-Commerce Pro · Panel de administración
        </Typography>
      </Box>

      {/* ── Right Panel — formulario ──────────────────────────── */}
      <Box
        sx={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          p: { xs: 3, sm: 6 },
          bgcolor: 'background.default',
        }}
      >
        {/* Mobile logo */}
        <Box
          sx={{
            display: { xs: 'flex', md: 'none' },
            alignItems: 'center',
            gap: 1.5,
            mb: 4,
          }}
        >
          <Box
            sx={{
              width: 40,
              height: 40,
              borderRadius: '50%',
              bgcolor: 'primary.main',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Typography sx={{ color: '#fff', fontWeight: 800, lineHeight: 1 }}>N.</Typography>
          </Box>
          <Typography variant="h6" fontWeight={700}>
            E-Commerce Pro
          </Typography>
        </Box>

        <Box sx={{ width: '100%', maxWidth: 400 }}>
          <Typography variant="h4" fontWeight={800} gutterBottom>
            Iniciar sesión
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
            ¿Nuevo usuario?{' '}
            <Typography
              component="span"
              variant="body2"
              sx={{ color: 'primary.main', fontWeight: 600, cursor: 'pointer' }}
            >
              Crear cuenta
            </Typography>
          </Typography>

          {login.isError && (
            <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
              Credenciales incorrectas. Verifica tu email y contraseña.
            </Alert>
          )}

          <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
            <Controller
              name="email"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Email"
                  type="email"
                  fullWidth
                  margin="normal"
                  error={!!errors.email}
                  helperText={errors.email?.message}
                  autoComplete="email"
                  autoFocus
                />
              )}
            />

            <Controller
              name="password"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Contraseña"
                  type={showPassword ? 'text' : 'password'}
                  fullWidth
                  margin="normal"
                  error={!!errors.password}
                  helperText={errors.password?.message}
                  autoComplete="current-password"
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          onClick={togglePassword}
                          edge="end"
                          aria-label="toggle password visibility"
                        >
                          {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
              )}
            />

            <Button
              type="submit"
              fullWidth
              variant="contained"
              size="large"
              loading={login.isPending}
              sx={{ mt: 3, mb: 2, py: 1.5, fontSize: '1rem', borderRadius: 2 }}
            >
              Ingresar
            </Button>
          </Box>

          <Divider sx={{ my: 2 }}>
            <Typography variant="caption" color="text.disabled">
              credenciales de demo
            </Typography>
          </Divider>

          <Stack spacing={1}>
            {DEMO_CREDENTIALS.map(({ email, role }) => (
              <Box
                key={email}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  px: 2,
                  py: 1.25,
                  borderRadius: 2,
                  bgcolor: 'action.hover',
                  border: '1px solid',
                  borderColor: 'divider',
                }}
              >
                <Box>
                  <Typography variant="caption" fontWeight={600} display="block" lineHeight={1.4}>
                    {email}
                  </Typography>
                  <Typography variant="caption" color="text.disabled" sx={{ fontSize: '0.7rem' }}>
                    contraseña: mock123
                  </Typography>
                </Box>
                <Chip
                  label={role}
                  size="small"
                  sx={{
                    bgcolor: alpha(PRIMARY_GREEN, 0.1),
                    color: PRIMARY_GREEN,
                    fontWeight: 600,
                    fontSize: '0.65rem',
                    border: `1px solid ${alpha(PRIMARY_GREEN, 0.24)}`,
                  }}
                />
              </Box>
            ))}
          </Stack>
        </Box>
      </Box>
    </Box>
  )
}
