    <template>
        <ion-page>
            <ion-header>
                <ion-toolbar>
                    <ion-title>Productos Artesanales</ion-title>
                    <ion-buttons slot="end">
                        <ion-button @click="openCart" fill="clear">
                            <ion-icon :icon="cartOutline"></ion-icon>
                            <ion-badge color="danger" v-if="cartStore.cartCount > 0">
                                {{ cartStore.cartCount }}
                            </ion-badge>
                        </ion-button>
                    </ion-buttons>
                    <ion-buttons slot="end">
                        <LogoutComponent />
                    </ion-buttons>
                </ion-toolbar>
            </ion-header>

            <ion-content class="ion-padding ion-page-products">
                <ion-grid class="ion-margin-top">
                    <ion-row>
                        <ion-col size="12" size-md="6" size-lg="2" v-for="product in products" :key="product.id">
                            <ion-card>
                                <img :src="product.image" :alt="product.name" />

                                <ion-card-header>
                                    <ion-card-title>{{ product.name }}</ion-card-title>
                                </ion-card-header>

                                <ion-card-content>
                                    <p>{{ product.description }}</p>

                                    <div class="price-stock-container">
                                        <ion-text color="primary" class="price">
                                            <h2>{{ formatPrice(product.price) }}</h2>
                                        </ion-text>

                                        <ion-chip
                                            :color="product.stock > 5 ? 'success' : product.stock > 0 ? 'warning' : 'danger'"
                                            size="small">
                                            <ion-label>Cantidad: {{ product.stock }}</ion-label>
                                        </ion-chip>
                                    </div>

                                    <div class="product-actions">
                                        <ion-button @click="addToCart(product)" :disabled="product.stock === 0"
                                            fill="solid">
                                            <ion-icon :icon="cartOutline" slot="start"></ion-icon>
                                            {{ product.stock === 0 ? 'Agotado' : 'Agregar' }}
                                        </ion-button>
                                    </div>
                                </ion-card-content>
                            </ion-card>
                        </ion-col>
                    </ion-row>
                </ion-grid>

                <ion-toast :is-open="showToast" :message="toastMessage" duration="2000" color="success" position="top"
                    @didDismiss="showToast = false">
                </ion-toast>
            </ion-content>
        </ion-page>
    </template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useProductsStore } from '@/stores/products.ts'
import { useCartStore } from '@/stores/cart.ts'
import { cartOutline } from 'ionicons/icons'
import {
    IonPage,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonButtons,
    IonButton,
    IonIcon,
    IonBadge,
    IonLabel,
    IonGrid,
    IonRow,
    IonCol,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonText,
    IonChip,
    IonToast,
    alertController
} from '@ionic/vue'
import LogoutComponent from './components/auth/LogoutComponent.vue'

const router = useRouter()
const productsStore = useProductsStore()
const cartStore = useCartStore()

const showToast = ref(false)
const toastMessage = ref('')

const products = computed(() => { return productsStore.allProducts })

const formatPrice = (price) => {
    return 'COP ' + price.toLocaleString('es-CO')
}

const addToCart = async (product) => {
    if (product.stock <= 0) return;

    try {
        await cartStore.addToCart(product)
        toastMessage.value = `${product.name} agregado al carrito`
        showToast.value = true
    } catch (error) {
        const alert = await alertController.create({
            header: 'Error',
            message: 'No se pudo agregar el producto al carrito',
            buttons: ['OK']
        })
        await alert.present()
    }
}

const openCart = () => {
    router.push('/cart')
}

onMounted(async () => {
    await productsStore.loadProducts()
    await cartStore.loadCart()
})
</script>

<style scoped>
img {
    width: 100%;
    height: 200px;
    object-fit: cover;
}

.price-stock-container {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin: 16px 0;
}

.price {
    font-weight: bold;
}

.product-actions {
    margin-top: 16px;
}

ion-badge {
    position: absolute;
    top: -6px;
    right: -6px;
    min-width: 20px;
    height: 20px;
}

.ion-page-products {
    --background: none;
    background: url('/public/img/llaveros_artesanales.jpg') no-repeat center center / cover;
}
</style>