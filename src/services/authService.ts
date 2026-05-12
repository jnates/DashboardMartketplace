import { apiClient } from '@/lib/axios'
import { MOCK_USERS } from '@/mocks/authMocks'
import type { AuthResponse, LoginCredentials } from '@/types/auth'

export const authService = {
  login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
    const mockUser = MOCK_USERS.find((m) => m.credentials.email === credentials.email)
    if (mockUser !== undefined) return Promise.resolve(mockUser.response)
    const { data } = await apiClient.post<AuthResponse>('/auth/login', credentials)
    return data
  },

  logout: async (): Promise<void> => {
    await apiClient.post('/auth/logout')
  },

  refreshToken: async (refreshToken: string): Promise<AuthResponse> => {
    const { data } = await apiClient.post<AuthResponse>('/auth/refresh', { refreshToken })
    return data
  },
}
