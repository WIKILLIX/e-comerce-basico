import { createRouter, createWebHistory } from '@ionic/vue-router';
import { RouteRecordRaw } from 'vue-router';
import LoginPage from '@/views/auth/LoginPage.vue'
import RegisterPage from '@/views/auth/RegisterPage.vue'
import ProductsPage from '../views/ProductsPage.vue'
import CartPage from '../views/CartPage.vue'

declare module 'vue-router' {
	interface RouteMeta {
		requiresAuth?: boolean
		guest?: boolean,
		title?: string
	}
}

const routes: Array<RouteRecordRaw> = [
	{
		path: '/',
		redirect: '/products'
	},
	{
		path: '/cart',
		name: 'cart',
		component: CartPage,
		meta: { requiresAuth: true }
	},
	{
		path: '/login',
		name: 'Login',
		component: LoginPage,
		meta: { guest: true }
	},
	{
		path: '/products',
		name: 'products',
		component: ProductsPage,
		meta: { requiresAuth: true }
	},
	{
		path: '/register',
		name: 'Register',
		component: RegisterPage,
		meta: { guest: true }
	}
]

const router = createRouter({
	history: createWebHistory(import.meta.env.BASE_URL),
	routes
})

router.beforeEach(async (to, from, next) => {
    const { useAuthStore } = await import('@/stores/auth')
    const authStore = useAuthStore()
    
    if (!authStore.isAuthenticated) {
        await authStore.loadStoredAuth()
    }
    
    if (to.meta.requiresAuth && !authStore.isAuthenticated) {
        next('/login')
    } else if (to.meta.guest && authStore.isAuthenticated) {
        next('/products')
    } else {
        next()
    }
})

export default router
