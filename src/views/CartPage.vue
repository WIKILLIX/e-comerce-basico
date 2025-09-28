<template>
    <ion-page>
        <ion-header>
            <ion-toolbar>
                <ion-buttons slot="start">
                    <ion-back-button defaultHref="/products"></ion-back-button>
                </ion-buttons>
                <ion-title>Carrito de Compras</ion-title>
                <ion-buttons slot="end">
                    <ion-button @click="clearCart" fill="clear" color="danger" v-if="cartStore.cartItems.length > 0">
                        <ion-icon :icon="trashOutline"></ion-icon>
                    </ion-button>
                </ion-buttons>
            </ion-toolbar>
        </ion-header>

        <ion-content class="ion-padding ion-page-cart">
            <div v-if="cartStore.cartItems.length === 0" class="empty-cart">
                <ion-icon :icon="cartOutline" size="large" color="medium"></ion-icon>
                <h2>Tu carrito está vacío</h2>
                <p>Agrega algunos productos para comenzar</p>
                <ion-button expand="block" router-link="/products" fill="solid">
                    Ver Productos
                </ion-button>
            </div>

            <div v-else>
                <ion-list>
                    <ion-item-sliding v-for="item in cartStore.cartItems" :key="item.id">
                        <ion-item>
                            <ion-thumbnail slot="start">
                                <img :src="item.image" :alt="item.name" />
                            </ion-thumbnail>

                            <ion-label>
                                <h2>{{ item.name }}</h2>
                                <p>{{ item.category }}</p>
                                <p>
                                    <ion-text color="primary">
                                        <strong>${{ formatPrice(item.price) }}</strong>
                                    </ion-text>
                                </p>
                            </ion-label>

                            <div class="quantity-controls" slot="end">
                                <ion-button size="small" fill="outline" @click="decreaseQuantity(item.id)"
                                    :disabled="item.quantity <= 1">
                                    <ion-icon :icon="removeOutline"></ion-icon>
                                </ion-button>

                                <ion-text class="quantity-text">{{ item.quantity }}</ion-text>

                                <ion-button size="small" fill="outline" @click="increaseQuantity(item.id)">
                                    <ion-icon :icon="addOutline"></ion-icon>
                                </ion-button>
                            </div>
                        </ion-item>

                        <ion-item-options side="end">
                            <ion-item-option color="danger" @click="removeItem(item.id)">
                                <ion-icon :icon="trashOutline"></ion-icon>
                                Eliminar
                            </ion-item-option>
                        </ion-item-options>
                    </ion-item-sliding>
                </ion-list>

                <!-- Resumen del carrito -->
                <ion-card class="cart-summary">
                    <ion-card-header>
                        <ion-card-title>Resumen de Compra</ion-card-title>
                    </ion-card-header>

                    <ion-card-content>
                        <div class="summary-row">
                            <span>Subtotal ({{ cartStore.cartCount }} artículos):</span>
                            <span class="amount">${{ formatPrice(cartStore.cartTotal) }}</span>
                        </div>

                        <div class="summary-row">
                            <span>Envío:</span>
                            <span class="amount">$15.000</span>
                        </div>

                        <div class="summary-row total-row">
                            <strong>Total:</strong>
                            <strong class="amount">${{ formatPrice(cartStore.cartTotal + 15000) }}</strong>
                        </div>

                        <ion-button expand="block" size="large" @click="proceedToCheckout" class="checkout-btn">
                            Proceder al Pago
                        </ion-button>
                    </ion-card-content>
                </ion-card>
            </div>
        </ion-content>
    </ion-page>
</template>

<script setup>
import { onMounted } from 'vue'
import { useCartStore } from '@/stores/cart.ts'
import { useProductsStore } from '@/stores/products.ts'
import { cartOutline, trashOutline, addOutline, removeOutline } from 'ionicons/icons'
import {
    IonPage,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonButtons,
    IonBackButton,
    IonButton,
    IonIcon,
    IonList,
    IonItem,
    IonItemSliding,
    IonItemOptions,
    IonItemOption,
    IonThumbnail,
    IonLabel,
    IonText,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    alertController
} from '@ionic/vue'

const cartStore = useCartStore()
const productsStore = useProductsStore()

const formatPrice = (price) => {
    return 'COP ' + price.toLocaleString('es-CO')
}

const increaseQuantity = async (productId) => {
    const item = cartStore.getCartItemById(productId)
    await cartStore.updateQuantity(productId, item.quantity + 1)
}

const decreaseQuantity = async (productId) => {
    const item = cartStore.getCartItemById(productId)
    if (item.quantity > 1) {
        await cartStore.updateQuantity(productId, item.quantity - 1)
    }
}

const removeItem = async (productId) => {
    const alert = await alertController.create({
        header: 'Confirmar eliminación',
        message: '¿Estás seguro de que quieres eliminar este producto del carrito?',
        buttons: [
            {
                text: 'Cancelar',
                role: 'cancel'
            },
            {
                text: 'Eliminar',
                role: 'destructive',
                handler: async () => {
                    await cartStore.removeFromCart(productId)
                }
            }
        ]
    })

    await alert.present()
}

onMounted(async () => {
    await productsStore.loadProducts()
    await cartStore.loadCart()
})

const clearCart = async () => {
    const actionSheet = await alertController.create({
        header: 'Limpiar carrito',
        buttons: [
            {
                text: 'Eliminar todos los productos',
                role: 'destructive',
                handler: async () => {
                    await cartStore.clearCart()
                }
            },
            {
                text: 'Cancelar',
                role: 'cancel'
            }
        ]
    })

    await actionSheet.present()
}

const proceedToCheckout = async () => {
    const alert = await alertController.create({
        header: 'Pago',
        message: `Total a pagar: $${formatPrice(cartStore.cartTotal + 15000)}`,
        subHeader: 'Tu pago ha sido rechazado',
        buttons: ['OK']
    })

    await alert.present()
}
</script>

<style scoped>
.empty-cart {
    text-align: center;
    padding: 60px 20px;
    background-color: var(--ion-color-light);
}

.empty-cart ion-icon {
    font-size: 80px;
    margin-bottom: 20px;
}

.empty-cart h2 {
    color: var(--ion-color-medium);
    margin: 20px 0 10px;
}

.empty-cart p {
    color: var(--ion-color-medium);
    margin-bottom: 30px;
}

.quantity-controls {
    display: flex;
    align-items: center;
    gap: 8px;
}

.quantity-text {
    min-width: 30px;
    text-align: center;
    font-weight: bold;
    font-size: 16px;
}

.cart-summary {
    margin-top: 20px;
    margin-bottom: 20px;
}

.summary-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin: 8px 0;
}

.total-row {
    border-top: 1px solid var(--ion-color-light-shade);
    padding-top: 16px;
    margin-top: 16px;
    font-size: 1.1em;
}

.amount {
    color: var(--ion-color-primary);
}

.checkout-btn {
    margin-top: 20px;
}

ion-thumbnail {
    --size: 60px;
    --border-radius: 8px;
}

ion-thumbnail img {
    object-fit: cover;
}

.ion-page-cart {
    --background: none;
    background: url('/img/llaveros_artesanales_v2.jpg') no-repeat center center / cover;
}
</style>