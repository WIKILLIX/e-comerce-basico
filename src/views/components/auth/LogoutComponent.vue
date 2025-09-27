<template>
    <ion-buttons slot="end">
        <ion-button @click="handleLogout">
            <ion-icon :icon="logOut"></ion-icon>
        </ion-button>
    </ion-buttons>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { logOut } from 'ionicons/icons'
import {
    IonButtons,
    IonButton,
    IonIcon,
    alertController
} from '@ionic/vue'

const router = useRouter()
const authStore = useAuthStore()

const handleLogout = async () => {
    const alert = await alertController.create({
        header: 'Cerrar Sesión',
        message: '¿Estás seguro de que quieres cerrar sesión?',
        buttons: [
            {
                text: 'Cancelar',
                role: 'cancel'
            },
            {
                text: 'Cerrar Sesión',
                handler: async () => {
                    await authStore.logout()
                    router.push('/login')
                }
            }
        ]
    })
    await alert.present()
}
</script>