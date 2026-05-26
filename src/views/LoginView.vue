<template>
  <div class="auth-container">
    <div class="auth-card">
      <div class="auth-header">
        <div class="auth-logo">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z" />
          </svg>
        </div>
        <h1 class="auth-title">Bienvenido</h1>
        <p class="auth-subtitle">Inicia sesión en tu cuenta de parqueadero</p>
      </div>

      <p v-if="authError" class="plate-error" style="margin-bottom: 1rem;">{{ authError }}</p>

      <div v-if="isAuthenticated" class="session-active">
        <p>Sesión activa como <strong>{{ userName }}</strong></p>
        <button type="button" class="btn btn-primary" @click="goToDashboard">
          Ir al panel de parqueadero
        </button>
        <button type="button" class="btn btn-secondary" @click="switchAccount">
          Usar otra cuenta
        </button>
      </div>

      <template v-else>
        <form @submit.prevent="handleLogin">
          <div class="form-group">
            <label class="form-label">Correo Electrónico</label>
            <input 
              type="email" 
              class="form-input" 
              placeholder="estudiante@universidad.edu"
              v-model="email"
            />
          </div>

          <button type="submit" class="btn btn-primary">
            Iniciar sesión con Auth0
          </button>
        </form>

        <div class="auth-divider">
          <span>o continúa con</span>
        </div>

        <button @click="loginWithAuth0()" class="btn btn-auth0">
          <svg width="20" height="20" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
            <path d="M55.97 45.2L45.2 8.03c-.55-1.9-2.59-3.03-4.49-2.48L8.03 16.3c-1.9.55-3.03 2.59-2.48 4.49l10.77 37.17c.55 1.9 2.59 3.03 4.49 2.48l32.68-10.75c1.9-.55 3.03-2.59 2.48-4.49z" fill="#EB5424"/>
          </svg>
          Continuar con Auth0
        </button>
      </template>

      <p class="auth-footer">
        ¿No tienes una cuenta? 
        <router-link to="/register">Regístrate aquí</router-link>
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuth0 } from '@auth0/auth0-vue'
import {
  buildAuthorizationParams,
  getAuth0SetupError,
  isAuth0Configured,
  parseAuth0CallbackError
} from '@/config/auth0'

const route = useRoute()
const router = useRouter()
const { loginWithRedirect, logout, isAuthenticated, user } = useAuth0()

const authError = ref('')
const email = ref('')

const userName = computed(() => user.value?.name || user.value?.email || 'Estudiante')

onMounted(() => {
  const setupError = getAuth0SetupError()
  if (setupError) {
    authError.value = setupError
    return
  }

  const callbackError = parseAuth0CallbackError(
    route.query.error_description,
    route.query.error
  )

  if (callbackError) {
    authError.value = callbackError
    router.replace({ path: route.path, query: {} })
  }
})

const goToDashboard = () => {
  router.push({ name: 'dashboard' })
}

const switchAccount = () => {
  logout({
    logoutParams: {
      returnTo: window.location.origin
    }
  })
}

const loginWithAuth0 = (extraParams = {}) => {
  if (!isAuth0Configured()) {
    authError.value = getAuth0SetupError()
    return
  }

  loginWithRedirect({
    authorizationParams: buildAuthorizationParams({
      prompt: 'select_account',
      ...extraParams
    }),
    appState: { target: '/dashboard' }
  })
}

const handleLogin = () => {
  loginWithAuth0(email.value ? { login_hint: email.value } : {})
}
</script>

<style scoped>
.session-active {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  margin-bottom: 1rem;
}

.session-active p {
  margin: 0;
  color: #475569;
  text-align: center;
}
</style>
