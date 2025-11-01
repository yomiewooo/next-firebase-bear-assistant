import { messaging } from '@/lib/firebase'
import admin from 'firebase-admin'

// Initialize Firebase Admin SDK for FCM
if (!admin.apps.length) {
  try {
    const serviceAccountKey = process.env.FIREBASE_SERVICE_ACCOUNT_KEY
    if (serviceAccountKey) {
      const serviceAccount = JSON.parse(serviceAccountKey)
      admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
        projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
      })
    } else {
      console.warn('Firebase service account key not found in environment variables')
    }
  } catch (error) {
    console.error('Error initializing Firebase Admin SDK:', error)
  }
}

export interface NotificationPayload {
  title: string
  body: string
  bearAnimationUrl?: string
  sound?: string
  badge?: number
}

export interface DeviceInfo {
  deviceToken: string
  timezoneOffset: number
  platform: 'ios' | 'android'
  status: string
  lastActiveAt: any
}

export async function sendPushNotification(
  deviceToken: string,
  payload: NotificationPayload
): Promise<{ success: boolean; error?: string }> {
  try {
    if (!admin.apps.length) {
      throw new Error('Firebase Admin SDK not initialized')
    }

    const message = {
      token: deviceToken,
      notification: {
        title: payload.title,
        body: payload.body,
      },
      apns: {
        payload: {
          aps: {
            sound: payload.sound || 'default',
            badge: payload.badge || 1,
            'mutable-content': 1,
          },
        },
        fcm_options: {
          image: payload.bearAnimationUrl,
        },
      },
      android: {
        notification: {
          sound: payload.sound || 'default',
          default_sound: true,
          default_vibrate_timings: true,
          default_light_settings: true,
        },
        fcm_options: {
          image: payload.bearAnimationUrl,
        },
      },
      data: {
        type: 'bear_notification',
        bearAnimationUrl: payload.bearAnimationUrl || '',
        timestamp: Date.now().toString(),
      },
    }

    const response = await admin.messaging().send(message)
    console.log('Successfully sent message:', response)
    return { success: true }

  } catch (error: any) {
    console.error('Error sending push notification:', error)

    // Handle specific FCM errors
    if (error.code === 'messaging/registration-token-not-registered') {
      return { success: false, error: 'Token not registered' }
    } else if (error.code === 'messaging/invalid-registration-token') {
      return { success: false, error: 'Invalid token' }
    }

    return { success: false, error: error.message }
  }
}

export function getActiveTimeDevices(devices: DeviceInfo[]): DeviceInfo[] {
  const now = new Date()
  const currentHourUTC = now.getUTCHours()
  const currentMinuteUTC = now.getUTCMinutes()

  return devices.filter(device => {
    if (device.status !== 'active') return false

    // Calculate device's local time
    const deviceLocalHour = (currentHourUTC + Math.floor(device.timezoneOffset / 60) + 24) % 24
    const deviceLocalMinute = (currentMinuteUTC + (device.timezoneOffset % 60) + 60) % 60

    // Check if device is in active window (9 AM - 11 PM local time)
    const deviceLocalTimeInMinutes = deviceLocalHour * 60 + deviceLocalMinute
    const activeStartMinutes = 9 * 60 // 9:00 AM
    const activeEndMinutes = 23 * 60 // 11:00 PM

    return deviceLocalTimeInMinutes >= activeStartMinutes && deviceLocalTimeInMinutes < activeEndMinutes
  })
}

export function getRandomNotificationMessages(): { title: string; body: string }[] {
  const messages = [
    {
      title: "Hi there! 🐻",
      body: "Just wanted to brighten your day with a smile!"
    },
    {
      title: "Bear Hug Time! 🤗",
      body: "Sending you a warm, fuzzy bear hug right now!"
    },
    {
      title: "Friendly Reminder ✨",
      body: "You're doing amazing! Keep up the great work!"
    },
    {
      title: "Cute Bear Says Hi! 👋",
      body: "Your friendly bear is here to make you smile!"
    },
    {
      title: "Bear Wisdom 🐻",
      body: "Sometimes the best moments are the simplest ones!"
    },
    {
      title: "Happy Bear Moment! 🌟",
      body: "Here's a little spark of joy from your bear friend!"
    },
    {
      title: "Bear Cheer! 🎉",
      body: "Celebrating you today, just because you're awesome!"
    },
    {
      title: "Gentle Bear Nudge 🐾",
      body: "Time for a quick break and a deep breath!"
    }
  ]

  return messages
}

export function getRandomBearAnimationUrl(): string {
  const bearAnimations = [
    'https://example.com/bear-waving.gif',
    'https://example.com/bear-dancing.gif',
    'https://example.com/bear-hugging.gif',
    'https://example.com/bear-smiling.gif',
    'https://example.com/bear-jumping.gif',
    'https://example.com/bear-sleeping.gif'
  ]

  return bearAnimations[Math.floor(Math.random() * bearAnimations.length)]
}

export function shouldSendNotification(device: DeviceInfo, lastSentTime?: Date): boolean {
  if (!lastSentTime) return true

  const hoursSinceLastSent = (Date.now() - lastSentTime.getTime()) / (1000 * 60 * 60)
  const minHoursBetween = 2
  const maxHoursBetween = 5

  // If it's been less than the minimum interval, don't send
  if (hoursSinceLastSent < minHoursBetween) return false

  // If it's been more than the maximum interval, send
  if (hoursSinceLastSent >= maxHoursBetween) return true

  // If it's in the random interval, use probability
  const probability = (hoursSinceLastSent - minHoursBetween) / (maxHoursBetween - minHoursBetween)
  return Math.random() < probability
}