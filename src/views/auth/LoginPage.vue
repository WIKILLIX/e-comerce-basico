<template>
    <ion-page>
        <ion-header>
            <ion-toolbar>
                <ion-title>Iniciar Sesión</ion-title>
            </ion-toolbar>
        </ion-header>

        <ion-content :fullscreen="true" class="ion-padding ion-page-login">
            <form @submit.prevent="handleLogin">
                <ion-card>
                    <ion-card-header>
                        <ion-card-title>Tienda Artesanal</ion-card-title>
                        <ion-card-subtitle>Ingresa tus credenciales</ion-card-subtitle>
                    </ion-card-header>

                    <ion-card-content>
                        <ion-item>
                            <ion-label position="floating">Email</ion-label>
                            <ion-input type="email" v-model="credentials.email" required
                                :disabled="authStore.loading"></ion-input>
                        </ion-item>

                        <ion-item>
                            <ion-label position="floating">Contraseña</ion-label>
                            <ion-input type="password" v-model="credentials.password" required
                                :disabled="authStore.loading"></ion-input>
                        </ion-item>

                        <div class="ion-margin-top">
                            <ion-button expand="block" type="submit" :disabled="authStore.loading">
                                <ion-spinner v-if="authStore.loading" slot="start"></ion-spinner>
                                {{ authStore.loading ? 'Iniciando...' : 'Iniciar Sesión' }}
                            </ion-button>
                        </div>

                        <div class="ion-text-center ion-margin-top">
                            <ion-button fill="clear" router-link="/register">
                                ¿No tienes cuenta? Regístrate
                            </ion-button>
                        </div>
                    </ion-card-content>
                </ion-card>
            </form>

            <ion-alert :is-open="!!authStore.error" :header="'Error'" :message="authStore.error" :buttons="['OK']"
                @didDismiss="authStore.error = null"></ion-alert>
        </ion-content>
    </ion-page>
</template>

<script setup>
import { reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import {
    IonPage,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
    IonCardContent,
    IonItem,
    IonLabel,
    IonInput,
    IonButton,
    IonSpinner,
    IonAlert,
    alertController
} from '@ionic/vue'

const router = useRouter()
const authStore = useAuthStore()

const credentials = reactive({
    email: '',
    password: ''
})

const handleLogin = async () => {
    const result = await authStore.login(credentials)

    if (result.success) {
        const alert = await alertController.create({
            header: 'Éxito',
            message: 'Inicio de sesión exitoso',
            buttons: ['OK']
        })
        await alert.present()
        router.push('/products')
    }
}
</script>

<style scoped>
.ion-page-login {
    --background: none;
    background: url('/public/img/mochilas_artesanales.jpg') no-repeat center center / cover;
}
</style>