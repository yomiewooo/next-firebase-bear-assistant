import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { z } from 'zod'
import { db, collection, getDocs, query, where } from '@/lib/firebase'
import {
  sendPushNotification,
  getRandomNotificationMessages,
  getRandomBearAnimationUrl
} from '@/lib/fcm'

// Manual notification schema
const ManualNotificationSchema = z.object({
  title: z.string().min(1, 'Title is required').optional(),
  body: z.string().min(1, 'Body is required').optional(),
  targetUsers: z.array(z.string()).optional(), // User IDs to target
  sendToAll: z.boolean().default(false),
  includeBearAnimation: z.boolean().default(true),
  customAnimationUrl: z.string().url().optional(),
})

export async function POST(request: NextRequest) {
  try {
    // Check authentication
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Parse and validate request body
    const requestBody = await request.json()
    const validatedData = ManualNotificationSchema.parse(requestBody)

    // Get notification content
    let title = validatedData.title
    let notificationBody = validatedData.body

    if (!title || !notificationBody) {
      const randomMessage = getRandomNotificationMessages()[Math.floor(Math.random() * getRandomNotificationMessages().length)]
      title = title || randomMessage.title
      notificationBody = notificationBody || randomMessage.body
    }

    const bearAnimationUrl = validatedData.customAnimationUrl ||
      (validatedData.includeBearAnimation ? getRandomBearAnimationUrl() : undefined)

    let devicesToTarget: any[] = []

    if (validatedData.sendToAll) {
      // Get all active devices
      const usersSnapshot = await getDocs(collection(db, 'users'))

      for (const userDoc of usersSnapshot.docs) {
        const devicesQuery = query(
          collection(db, 'users', userDoc.id, 'devices'),
          where('status', '==', 'active')
        )
        const devicesSnapshot = await getDocs(devicesQuery)

        devicesSnapshot.docs.forEach(deviceDoc => {
          devicesToTarget.push({
            deviceToken: deviceDoc.data().deviceToken,
            userId: userDoc.id,
            deviceId: deviceDoc.id,
            platform: deviceDoc.data().platform,
          })
        })
      }
    } else if (validatedData.targetUsers && validatedData.targetUsers.length > 0) {
      // Get devices for specific users
      for (const userId of validatedData.targetUsers) {
        const devicesQuery = query(
          collection(db, 'users', userId, 'devices'),
          where('status', '==', 'active')
        )
        const devicesSnapshot = await getDocs(devicesQuery)

        devicesSnapshot.docs.forEach(deviceDoc => {
          devicesToTarget.push({
            deviceToken: deviceDoc.data().deviceToken,
            userId,
            deviceId: deviceDoc.id,
            platform: deviceDoc.data().platform,
          })
        })
      }
    } else {
      return NextResponse.json(
        { error: 'Either sendToAll must be true or targetUsers must be provided' },
        { status: 400 }
      )
    }

    if (devicesToTarget.length === 0) {
      return NextResponse.json(
        { error: 'No active devices found to send notifications to' },
        { status: 404 }
      )
    }

    // Send notifications
    const results = {
      totalDevices: devicesToTarget.length,
      successful: 0,
      failed: 0,
      errors: [] as string[],
    }

    for (const device of devicesToTarget) {
      try {
        const result = await sendPushNotification(device.deviceToken, {
          title,
          body: notificationBody,
          bearAnimationUrl,
          sound: 'default',
          badge: 1,
        })

        if (result.success) {
          results.successful++
        } else {
          results.failed++
          results.errors.push(`Device ${device.deviceId} (${device.deviceToken.substring(0, 10)}...): ${result.error}`)
        }
      } catch (error) {
        results.failed++
        results.errors.push(`Device ${device.deviceId}: ${error}`)
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Manual notification job completed',
      results,
      notification: {
        title,
        body: notificationBody,
        bearAnimationUrl,
        sentAt: new Date().toISOString(),
      }
    })

  } catch (error) {
    console.error('Manual notification send error:', error)

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          error: 'Validation error',
          details: error.errors
        },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}