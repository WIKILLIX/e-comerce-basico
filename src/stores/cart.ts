import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { Preferences } from '@capacitor/preferences'
import { Product } from '@/interfaces/Index'
import { useProductsStore } from './products'
import { useAuthStore } from './auth'

export interface CartItem extends Product {
    quantity: number
    addedAt: string
}

export const useCartStore = defineStore('cart', () => {
    const items = ref<CartItem[]>([])
    const loading = ref<boolean>(false)
    const error = ref<string | null>(null)
    const authStore = useAuthStore()

    const cartItems = computed(() => items.value)
    
    const cartCount = computed(() => 
        items.value.reduce((total, item) => total + item.quantity, 0)
    )
    
    const cartTotal = computed(() => 
        items.value.reduce((total, item) => total + (item.price * item.quantity), 0)
    )
    
    const getCartItemById = computed(() => 
        (productId: string | number) => items.value.find(item => item.id === productId)
    )

    const addToCart = async (product: Product): Promise<void> => {
        const existingItem = items.value.find(item => item.id === product.id)
        
        if (existingItem) {
            existingItem.quantity += 1
        } else {
            items.value.push({
                ...product,
                quantity: 1,
                addedAt: new Date().toISOString()
            })
        }
        
        const productsStore = useProductsStore()
        productsStore.decreaseStock(product.id, 1)
        
        await saveCart()
    }

    const updateQuantity = async (productId: string | number, quantity: number): Promise<void> => {
        const item = items.value.find(item => item.id === productId)
        if (item) {
            if (quantity <= 0) {
                await removeFromCart(productId)
            } else {
                const oldQuantity = item.quantity
                item.quantity = quantity
                
                const productsStore = useProductsStore()
                const quantityDiff = quantity - oldQuantity
                const productIdNum = typeof productId === 'string' ? parseInt(productId) : productId
                if (quantityDiff > 0) {
                    productsStore.decreaseStock(productIdNum, quantityDiff)
                } else if (quantityDiff < 0) {
                    productsStore.increaseStock(productIdNum, Math.abs(quantityDiff))
                }
                
                await saveCart()
            }
        }
    }

    const removeFromCart = async (productId: string | number): Promise<void> => {
        const item = items.value.find(item => item.id === productId)
        if (item) {
            const productsStore = useProductsStore()
            const productIdNum = typeof productId === 'string' ? parseInt(productId) : productId
            productsStore.increaseStock(productIdNum, item.quantity)
            
            items.value = items.value.filter(item => item.id !== productId)
            await saveCart()
        }
    }

    const clearCart = async (): Promise<void> => {
        const productsStore = useProductsStore()
        items.value.forEach(item => {
            productsStore.increaseStock(item.id, item.quantity)
        })
        
        items.value = []
        await saveCart()
    }

    const saveCart = async (): Promise<void> => {
        try {
            loading.value = true
            error.value = null
            
            await Preferences.set({
                key: 'shopping_cart_' + authStore.getUser?.id,
                value: JSON.stringify(items.value)
            })
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Error guardando carrito'
            console.error('Error guardando carrito:', err)
            error.value = errorMessage
        } finally {
            loading.value = false
        }
    }

    const loadCart = async (): Promise<void> => {
        try {
            loading.value = true
            error.value = null
            
            const result = await Preferences.get({ key: 'shopping_cart_' + authStore.getUser?.id })

            if (result.value) {
                items.value = JSON.parse(result.value) as CartItem[]
                
                const productsStore = useProductsStore()
                productsStore.adjustStockFromCart(items.value)
            }
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Error cargando carrito'
            console.error('Error cargando carrito:', err)
            error.value = errorMessage
            items.value = []
        } finally {
            loading.value = false
        }
    }

    const incrementItem = async (productId: string | number): Promise<void> => {
        const item = items.value.find(item => item.id === productId)
        if (item) {
            await updateQuantity(productId, item.quantity + 1)
        }
    }

    const decrementItem = async (productId: string | number): Promise<void> => {
        const item = items.value.find(item => item.id === productId)
        if (item) {
            await updateQuantity(productId, item.quantity - 1)
        }
    }

    const isInCart = computed(() => 
        (productId: string | number): boolean => 
        items.value.some(item => item.id === productId)
    )

    const getItemQuantity = computed(() => 
        (productId: string | number): number => {
            const item = items.value.find(item => item.id === productId)
            return item ? item.quantity : 0
        }
    )

    const formattedTotal = computed(() => 
        new Intl.NumberFormat('es-CO', {
            style: 'currency',
            currency: 'COP'
        }).format(cartTotal.value)
    )

    return {
        items,
        loading,
        error,
        cartItems,
        cartCount,
        cartTotal,
        getCartItemById,
        isInCart,
        getItemQuantity,
        formattedTotal,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        saveCart,
        loadCart,
        incrementItem,
        decrementItem
    }
})