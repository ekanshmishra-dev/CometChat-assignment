import {
  CometChatUIKit,
  UIKitSettingsBuilder,
} from '@cometchat/chat-uikit-react'

export const COMETCHAT_CONFIG = {
  appId: import.meta.env.VITE_COMETCHAT_APP_ID,
  region: import.meta.env.VITE_COMETCHAT_REGION,
  authKey: import.meta.env.VITE_COMETCHAT_AUTH_KEY,
}

export const DEMO_USERS = [
  { uid: 'user1', name: 'Demo User One', initials: 'U1' },
  { uid: 'user2', name: 'Demo User Two', initials: 'U2' },
]

let initialized = false
let initializationInFlight = null
let loginInFlight = null

export function getMissingConfig() {
  return Object.entries(COMETCHAT_CONFIG)
    .filter(([, value]) => !value)
    .map(([key]) => key)
}

export function getConfigIssues() {
  const issues = []
  const missing = getMissingConfig()

  if (missing.length > 0) {
    issues.push(`Missing CometChat configuration: ${missing.join(', ')}`)
  }

  if (
    COMETCHAT_CONFIG.region &&
    !/^[a-z]{2}$/i.test(COMETCHAT_CONFIG.region)
  ) {
    issues.push(
      'Invalid CometChat region. Use the short dashboard region code, such as us, eu, or in.',
    )
  }

  return issues
}

export function formatCometChatError(error) {
  if (error instanceof Error) return error.message
  if (typeof error === 'string') return error

  try {
    return JSON.stringify(error, null, 2)
  } catch {
    return String(error)
  }
}

export async function initializeCometChat() {
  if (initialized) return
  if (initializationInFlight) {
    await initializationInFlight
    return
  }

  const issues = getConfigIssues()
  if (issues.length > 0) {
    throw new Error(issues.join(' '))
  }

  const settings = new UIKitSettingsBuilder()
    .setAppId(COMETCHAT_CONFIG.appId)
    .setRegion(COMETCHAT_CONFIG.region)
    .setAuthKey(COMETCHAT_CONFIG.authKey)
    .subscribePresenceForAllUsers()
    .build()

  initializationInFlight = CometChatUIKit.init(settings)

  try {
    await initializationInFlight
    initialized = true
  } finally {
    initializationInFlight = null
  }
}

export async function loginAs(uid) {
  const loggedInUser = await CometChatUIKit.getLoggedinUser()

  if (loggedInUser?.getUid() === uid) return loggedInUser
  if (loggedInUser) {
    await CometChatUIKit.logout()
  }

  if (!loginInFlight) {
    loginInFlight = CometChatUIKit.login(uid)
  }

  try {
    return await loginInFlight
  } finally {
    loginInFlight = null
  }
}

export async function logout() {
  const loggedInUser = await CometChatUIKit.getLoggedinUser()
  if (loggedInUser) {
    await CometChatUIKit.logout()
  }
}
