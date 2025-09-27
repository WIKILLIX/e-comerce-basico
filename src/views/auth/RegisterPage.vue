<template>
    <ion-page>
        <ion-header>
            <ion-toolbar>
                <ion-title>Registro</ion-title>
            </ion-toolbar>
        </ion-header>

        <ion-content :fullscreen="true" class="ion-padding ion-page-register">
            <form @submit.prevent="handleRegister">
                <ion-card>
                    <ion-card-header>
                        <ion-card-title>Crear Cuenta</ion-card-title>
                        <ion-card-subtitle>Completa los datos</ion-card-subtitle>
                    </ion-card-header>

                    <ion-card-content>
                        <ion-item>
                            <ion-label position="floating">Nombre Completo</ion-label>
                            <ion-input type="text" v-model="userData.name" required
                                :disabled="authStore.loading"></ion-input>
                        </ion-item>

                        <ion-item>
                            <ion-label position="floating">Email</ion-label>
                            <ion-input type="email" v-model="userData.email" required
                                :disabled="authStore.loading"></ion-input>
                        </ion-item>

                        <ion-item>
                            <ion-label position="floating">Contraseña</ion-label>
                            <ion-input type="password" v-model="userData.password" required
                                :disabled="authStore.loading"></ion-input>
                        </ion-item>

                        <ion-item>
                            <ion-label position="floating">Confirmar Contraseña</ion-label>
                            <ion-input type="password" v-model="userData.confirmPassword" required
                                :disabled="authStore.loading"></ion-input>
                        </ion-item>

                        <div class="ion-margin-top">
                            <ion-button expand="block" type="submit" :disabled="authStore.loading" color="primary">
                                <ion-spinner v-if="authStore.loading" slot="start"></ion-spinner>
                                {{ authStore.loading ? 'Registrando...' : 'Crear Cuenta' }}
                            </ion-button>
                        </div>

                        <div class="ion-text-center ion-margin-top">
                            <ion-button fill="clear" router-link="/login">
                                ¿Ya tienes cuenta? Inicia sesión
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

const userData = reactive({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
})

const handleRegister = async () => {
    if (userData.password !== userData.confirmPassword) {
        const alert = await alertController.create({
            header: 'Error',
            message: 'Las contraseñas no coinciden',
            buttons: ['OK']
        })
        await alert.present()
        return
    }

    if (userData.password.length < 6) {
        const alert = await alertController.create({
            header: 'Error',
            message: 'La contraseña debe tener al menos 6 caracteres',
            buttons: ['OK']
        })
        await alert.present()
        return
    }

    const result = await authStore.register({
        name: userData.name,
        email: userData.email,
        password: userData.password
    })

    if (result.success) {
        const alert = await alertController.create({
            header: 'Registro Exitoso',
            message: 'Tu cuenta ha sido creada. Ahora puedes iniciar sesión.',
            buttons: ['OK']
        })
        await alert.present()
        router.push('/login')
    }
}
</script>

<style scoped>
.ion-page-register {
    --background: none;
    background: url('/public/img/mochilas_artesanales_v2.jpg') no-repeat center center / cover;
}
</style>