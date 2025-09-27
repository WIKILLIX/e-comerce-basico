import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { Product } from '@/interfaces/Index'

export const useProductsStore = defineStore('products', () => {
    const initialProducts: Product[] = [
        {
            id: 1,
            name: 'Bolso artesanal negro',
            price: 80000,
            image: '/public/img/mochila_negra.webp',
            description: 'Bolso artesanal negro hecho a mano con técnicas ancestrales',
            stock: 15,
        },
        {
            id: 2,
            name: 'Mochila Wayuu crema',
            price: 120000,
            image: '/public/img/mochila_wayu_crema.png',
            description: 'Mochila tejida a mano por artesanas Wayuu crema',
            stock: 8,
        },
        {
            id: 3,
            name: 'Mochila tejida virgen',
            price: 180000,
            image: '/public/img/mochila_wayuu_guadalupe.jpg',
            description: 'Mochila tejida virgen de guadalupe de alta calidad',
            stock: 5,
        },
        {
            id: 4,
            name: 'Llavero girasol',
            price: 25000,
            image: '/public/img/llavero_girasol.jpg',
            description: 'Llavero tejido a mano girasol de alta calidad',
            stock: 12,
        },
        {
            id: 5,
            name: 'Llavero corazón',
            price: 25000,
            image: '/public/img/llavero_corazon.jpg',
            description: 'Llavero tejido a mano corazón de alta calidad',
            stock: 3,
        },
        {
            id: 6,
            name: 'Llavero stitch',
            price: 35000,
            image: '/public/img/llavero_stich.jpg',
            description: 'Llavero tejido a mano stitch de alta calidad',
            stock: 20,
        }
    ]

    const products = ref<Product[]>([...initialProducts])
    const loading = ref<boolean>(false)
    const error = ref<string | null>(null)

    const allProducts = computed(() => products.value)

    const loadProducts = async (): Promise<void> => {
        loading.value = true
        error.value = null

        try {
            await new Promise(resolve => setTimeout(resolve, 100))
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Error cargando productos'
            error.value = errorMessage
            console.error('Error cargando productos:', err)
        } finally {
            loading.value = false
        }
    }

    const decreaseStock = (productId: number, quantity: number = 1): boolean => {
        const product = products.value.find(p => p.id === productId)
        if (product && product.stock >= quantity) {
          product.stock -= quantity
          return true
        }
        return false
      }
    
      const increaseStock = (productId: number, quantity: number = 1): void => {
        const product = products.value.find(p => p.id === productId)
        if (product) {
          product.stock += quantity
        }
      }

    const adjustStockFromCart = (cartItems: any[]): void => {
        products.value = [...initialProducts]
        
        cartItems.forEach(cartItem => {
            const product = products.value.find(p => p.id === cartItem.id)
            if (product) {
                product.stock -= cartItem.quantity
                if (product.stock < 0) {
                    product.stock = 0
                }
            }
        })
    }

    return {
        products,
        loading,
        error,
        allProducts,
        loadProducts,
        decreaseStock,
        increaseStock,
        adjustStockFromCart,
    }
})