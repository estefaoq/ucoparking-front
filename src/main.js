import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { createAuth0, createAuthGuard } from '@auth0/auth0-vue'
import App from './App.vue'
import router from './router'
import './styles/main.css'
import { auth0SessionCache } from './services/auth0SessionCache'
import {
  auth0Config,
  buildAuthorizationParams,
  getAuth0SetupError
} from './config/auth0'

const setupError = getAuth0SetupError()
if (setupError && import.meta.env.DEV) {
  console.warn(`[Auth0] ${setupError}`)
}

const app = createApp(App)

app.use(createPinia())
app.use(router)

app.use(
  createAuth0({
    domain: auth0Config.domain,
    clientId: auth0Config.clientId,
    authorizationParams: buildAuthorizationParams(),
    cache: auth0SessionCache,
    useRefreshTokens: false,
    onRedirectCallback(appState) {
      router.push(appState?.target ?? '/dashboard')
    }
  })
)

const authGuard = createAuthGuard(app, {
  redirectLoginOptions: {
    authorizationParams: buildAuthorizationParams()
  }
})

router.beforeEach(async (to) => {
  if (to.meta.requiresAuth) {
    return authGuard(to)
  }
  return true
})

app.mount('#app')
