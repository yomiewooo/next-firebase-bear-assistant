import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { db, collection, getDocs, query, where, doc, deleteDoc, Timestamp } from '@/lib/firebase'
import {
  sendPushNotification,
  getActiveTimeDevices,
  getRandomNotificationMessages,
  getRandomBearAnimationUrl,
  shouldSendNotification,
  DeviceInfo
} from '@/lib/fcm'

// Simple authorization check for cron jobs
function verifyCronAuth(request: NextRequest): boolean {
  const authHeader = request.headers.get('authorization')
  const cronSecret = process.env.CRON_SECRET

  if (!cronSecret) {
    console.warn('CRON_SECRET not configured, allowing requests in development')
    return process.env.NODE_ENV !== 'production'
  }

  return authHeader === `Bearer ${cronSecret}`
}

export async function POST(request: NextRequest) {
  try {
    // Verify cron authorization
    if (!verifyCronAuth(request)) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    console.log('Starting scheduled notification job...')

    // Get all users with registered devices
    const usersQuery = query(collection(db, 'users'))
    const usersSnapshot = await getDocs(usersQuery)

    let totalNotificationsSent = 0
    let totalDevicesProcessed = 0
    let errors: string[] = []

    for (const userDoc of usersSnapshot.docs) {
      try {
        // Get devices for this user
        const devicesQuery = query(
          collection(db, 'users', userDoc.id, 'devices'),
          where('status', '==', 'active')
        )
        const devicesSnapshot = await getDocs(devicesQuery)

        const devices: DeviceInfo[] = devicesSnapshot.docs.map(doc => ({
          deviceToken: doc.data().deviceToken,
          timezoneOffset: doc.data().timezoneOffset,
          platform: doc.data().platform,
          status: doc.data().status,
          lastActiveAt: doc.data().lastActiveAt,
        }))

        // Filter devices in active time window
        const activeDevices = getActiveTimeDevices(devices)
        totalDevicesProcessed += activeDevices.length

        for (const device of activeDevices) {
          try {
            // Check if we should send notification to this device
            // In a real implementation, you'd store last notification time per device
            const shouldSend = shouldSendNotification(device)

            if (!shouldSend) {
              console.log(`Skipping device ${device.deviceToken.substring(0, 10)}... - too soon since last notification`)
              continue
            }

            // Get random message and bear animation
            const messages = getRandomNotificationMessages()
            const randomMessage = messages[Math.floor(Math.random() * messages.length)]
            const bearAnimationUrl = getRandomBearAnimationUrl()

            // Send push notification
            const result = await sendPushNotification(device.deviceToken, {
              title: randomMessage.title,
              body: randomMessage.body,
              bearAnimationUrl,
              sound: 'default',
              badge: 1,
            })

            if (result.success) {
              totalNotificationsSent++
              console.log(`Successfully sent notification to device ${device.deviceToken.substring(0, 10)}...`)

              // In a real implementation, update last notification time for this device
              // await updateDeviceLastNotification(device.deviceToken)
            } else {
              // Handle expired/invalid tokens
              if (result.error?.includes('not registered') || result.error?.includes('Invalid token')) {
                console.log(`Removing invalid device token: ${device.deviceToken.substring(0, 10)}...`)
                // Find and delete the device document
                const deviceDocs = await getDocs(devicesQuery)
                for (const deviceDoc of deviceDocs.docs) {
                  if (deviceDoc.data().deviceToken === device.deviceToken) {
                    await deleteDoc(doc(db, 'users', userDoc.id, 'devices', deviceDoc.id))
                    break
                  }
                }
              } else {
                errors.push(`Failed to send to ${device.deviceToken.substring(0, 10)}...: ${result.error}`)
              }
            }

          } catch (deviceError) {
            console.error('Error processing device:', deviceError)
            errors.push(`Device processing error: ${deviceError}`)
          }
        }

      } catch (userError) {
        console.error('Error processing user:', userError)
        errors.push(`User ${userDoc.id} processing error: ${userError}`)
      }
    }

    const response = {
      success: true,
      summary: {
        totalUsers: usersSnapshot.size,
        totalDevicesProcessed,
        totalNotificationsSent,
        errors: errors.length,
        timestamp: new Date().toISOString(),
      },
      errors: errors.length > 0 ? errors : undefined,
    }

    console.log('Notification job completed:', response.summary)
    return NextResponse.json(response)

  } catch (error) {
    console.error('Scheduled notification job error:', error)
    return NextResponse.json(
      {
        error: 'Internal server error',
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    )
  }
}

export async function GET() {
  // For manual testing via browser
  return NextResponse.json({
    message: 'Scheduled notification system endpoint',
    usage: {
      method: 'POST',
      headers: {
        'Authorization': 'Bearer CRON_SECRET'
      },
      description: 'Sends cute bear notifications to devices in active time windows'
    },
    notes: [
      'Active hours: 9 AM - 11 PM local device time',
      'Random intervals: 2-5 hours between notifications',
      'Includes bear animation attachments',
      'Cleans up invalid device tokens automatically'
    ]
  })
}