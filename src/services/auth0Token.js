import {
  auth0Config,
  buildAuthorizationParams,
  isApiAudienceConfigured
} from '@/config/auth0'

let getAccessTokenSilently = null

export function setAuth0TokenGetter(getter) {
  getAccessTokenSilently = getter
}

export async function getAccessToken() {
  if (!isApiAudienceConfigured()) {
    return null
  }

  if (!getAccessTokenSilently) {
    return null
  }

  try {
    return await getAccessTokenSilently({
      authorizationParams: buildAuthorizationParams()
    })
  } catch (error) {
    if (import.meta.env.DEV) {
      console.warn('[Auth0] No se pudo obtener el token:', error?.message || error)
    }
    return null
  }
}

export function getAuth0Audience() {
  return auth0Config.audience
}

export { isApiAudienceConfigured }
