const domain = import.meta.env.VITE_AUTH0_DOMAIN?.trim() || ''
const clientId = import.meta.env.VITE_AUTH0_CLIENT_ID?.trim() || ''
const audience = import.meta.env.VITE_AUTH0_AUDIENCE?.trim() || ''

export const auth0Config = {
  domain,
  clientId,
  audience,
  redirectUri: window.location.origin,
  scope: 'openid profile email'
}

export function buildAuthorizationParams(extra = {}) {
  const params = {
    redirect_uri: auth0Config.redirectUri,
    scope: auth0Config.scope,
    ...extra
  }

  if (auth0Config.audience) {
    params.audience = auth0Config.audience
  }

  return params
}

export function isAuth0Configured() {
  return Boolean(auth0Config.domain && auth0Config.clientId)
}

export function isApiAudienceConfigured() {
  return Boolean(auth0Config.audience)
}

export function getAuth0SetupError() {
  if (!auth0Config.domain || !auth0Config.clientId) {
    return 'Faltan VITE_AUTH0_DOMAIN o VITE_AUTH0_CLIENT_ID en UcoParkingFront/.env'
  }
  return ''
}

export function parseAuth0CallbackError(errorDescription, errorCode) {
  const message = decodeURIComponent(String(errorDescription || errorCode || ''))

  if (!message) {
    return ''
  }

  if (message.includes('Service not found') || message.includes('invalid audience')) {
    return (
      'Auth0: el API (audience) no existe. Deja comentado VITE_AUTH0_AUDIENCE en .env ' +
      'o crea el API con identifier https://uco-parking-api en Auth0 Dashboard.'
    )
  }

  if (message.includes('Callback URL mismatch') || message.includes('redirect_uri')) {
    return (
      'Auth0: URL de callback incorrecta. En Auth0 Dashboard agrega: ' +
      'http://localhost:5173 y http://127.0.0.1:5173 en Callback, Logout y Web Origins.'
    )
  }

  return message
}
