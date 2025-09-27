import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { Preferences } from '@capacitor/preferences'

export interface User {
    id: string
    name: string
    email: string
    password?: string
    createdAt: string
}

export interface StoredUser extends User {
    password: string
}

export interface LoginCredentials {
    email: string
    password: string
}

export interface RegisterData {
    name: string
    email: string
    password: string
}

export interface TokenData {
    userId: string
    email: string
    timestamp: number
    expires: number
}

export interface AuthResponse {
    success: boolean
    data?: any
    error?: string
}

export const useAuthStore = defineStore('auth', () => {
    const user = ref<User | null>(null)
    const token = ref<string | null>(null)
    const isAuthenticated = ref<boolean>(false)
    const loading = ref<boolean>(false)
    const error = ref<string | null>(null)

    const getUser = computed(() => user.value)
    const getToken = computed(() => token.value)
    const isLoggedIn = computed(() => isAuthenticated.value)

    const generateSimpleToken = (userData: User): string => {
        const timestamp = Date.now()
        const tokenData: TokenData = {
            userId: userData.id,
            email: userData.email,
            timestamp: timestamp,
            expires: timestamp + (24 * 60 * 60 * 1000) 
        }
        return btoa(JSON.stringify(tokenData))
    }

    const isValidToken = (tokenString: string): boolean => {
        try {
            const tokenData: TokenData = JSON.parse(atob(tokenString))
            return tokenData.expires > Date.now()
        } catch {
            return false
        }
    }

    const login = async (credentials: LoginCredentials): Promise<AuthResponse> => {
        loading.value = true
        error.value = null
        
        try {
            const usersResult = await Preferences.get({ key: 'registered_users' })
            const users: StoredUser[] = usersResult.value ? JSON.parse(usersResult.value) : []
            
            const foundUser = users.find(u => u.email === credentials.email)
            
            if (!foundUser) {
                throw new Error('Usuario no encontrado')
            }
            
            if (foundUser.password !== credentials.password) {
                throw new Error('Contraseña incorrecta')
            }
            
            const authToken = generateSimpleToken(foundUser)
            
            await Preferences.set({ key: 'auth_token', value: authToken })
            await Preferences.set({ key: 'current_user', value: JSON.stringify(foundUser) })
            
            token.value = authToken
            user.value = { ...foundUser }
            delete user.value.password 
            isAuthenticated.value = true
            return { success: true }

        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Error desconocido'
            error.value = errorMessage
            return { success: false, error: error.value }
        } finally {
            loading.value = false
        }
    }

    const register = async (userData: RegisterData): Promise<AuthResponse> => {
        loading.value = true
        error.value = null
        
        try {
            const usersResult = await Preferences.get({ key: 'registered_users' })
            const users: StoredUser[] = usersResult.value ? JSON.parse(usersResult.value) : []
            
            if (users.some(u => u.email === userData.email)) {
                throw new Error('El email ya está registrado')
            }

            const newUser: StoredUser = {
                id: Date.now().toString(),
                name: userData.name,
                email: userData.email,
                password: userData.password,
                createdAt: new Date().toISOString()
            }
            
            users.push(newUser)
            
            await Preferences.set({ 
                key: 'registered_users', 
                value: JSON.stringify(users) 
            })
            
            return { success: true, data: { message: 'Usuario registrado exitosamente' } }
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Error desconocido'
            error.value = errorMessage
            return { success: false, error: error.value }
        } finally {
            loading.value = false
        }
    }

    const logout = async (): Promise<void> => {
        await Preferences.remove({ key: 'auth_token' })
        await Preferences.remove({ key: 'current_user' })
        
        token.value = null
        user.value = null
        isAuthenticated.value = false
    }

    const loadStoredAuth = async (): Promise<void> => {
        try {
            const tokenResult = await Preferences.get({ key: 'auth_token' })
            const userResult = await Preferences.get({ key: 'current_user' })
            
            if (tokenResult.value && userResult.value) {
                if (isValidToken(tokenResult.value)) {
                    token.value = tokenResult.value
                    user.value = JSON.parse(userResult.value) as User
                    isAuthenticated.value = true
                } else {
                    await logout()
                }
            }
        } catch (error) {
            console.error('Error cargando datos almacenados:', error)
            await logout()
        }
    }

    const getAllUsers = async (): Promise<StoredUser[]> => {
        try {
            const usersResult = await Preferences.get({ key: 'registered_users' })
            return usersResult.value ? JSON.parse(usersResult.value) as StoredUser[] : []
        } catch (error) {
            console.error('Error obteniendo usuarios:', error)
            return []
        }
    }

    const clearAllData = async (): Promise<void> => {
        await Preferences.remove({ key: 'registered_users' })
        await Preferences.remove({ key: 'auth_token' })
        await Preferences.remove({ key: 'current_user' })
        
        token.value = null
        user.value = null
        isAuthenticated.value = false
    }

    return {
        user,
        token,
        isAuthenticated,
        loading,
        error,
        getUser,
        getToken,
        isLoggedIn,
        login,
        register,
        logout,
        loadStoredAuth,
        getAllUsers,
        clearAllData,
        generateSimpleToken,
        isValidToken
    }
})