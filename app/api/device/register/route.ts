import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { z } from 'zod'
import { db, collection, doc, setDoc, getDoc, Timestamp } from '@/lib/firebase'

// Device registration schema
const DeviceRegistrationSchema = z.object({
  deviceToken: z.string().min(1, 'Device token is required'),
  deviceId: z.string().min(1, 'Device ID is required'),
  timezoneOffset: z.number().min(-720).max(720), // UTC offset in minutes, range from -12 to +12 hours
  platform: z.enum(['ios', 'android']).default('ios'),
  appVersion: z.string().optional(),
  deviceModel: z.string().optional(),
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
    const body = await request.json()
    const validatedData = DeviceRegistrationSchema.parse(body)

    // Create device document reference
    const deviceRef = doc(db, 'users', userId, 'devices', validatedData.deviceId)

    // Prepare device data
    const deviceData = {
      deviceToken: validatedData.deviceToken,
      timezoneOffset: validatedData.timezoneOffset,
      platform: validatedData.platform,
      appVersion: validatedData.appVersion || null,
      deviceModel: validatedData.deviceModel || null,
      registeredAt: Timestamp.now(),
      lastActiveAt: Timestamp.now(),
      status: 'active',
    }

    // Save or update device registration
    await setDoc(deviceRef, deviceData, { merge: true })

    return NextResponse.json({
      success: true,
      message: 'Device registered successfully',
      deviceId: validatedData.deviceId,
      registeredAt: deviceData.registeredAt.toDate().toISOString(),
    })

  } catch (error) {
    console.error('Device registration error:', error)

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

export async function GET(request: NextRequest) {
  try {
    // Check authentication
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Get URL parameters
    const { searchParams } = new URL(request.url)
    const deviceId = searchParams.get('deviceId')

    if (!deviceId) {
      return NextResponse.json(
        { error: 'Device ID is required' },
        { status: 400 }
      )
    }

    // Query device document
    const deviceRef = doc(db, 'users', userId, 'devices', deviceId)
    const deviceSnap = await getDoc(deviceRef)

    if (!deviceSnap.exists()) {
      return NextResponse.json(
        { error: 'Device not found' },
        { status: 404 }
      )
    }

    const deviceData = deviceSnap.data()

    return NextResponse.json({
      success: true,
      device: {
        id: deviceSnap.id,
        ...deviceData,
        registeredAt: deviceData.registeredAt.toDate().toISOString(),
        lastActiveAt: deviceData.lastActiveAt.toDate().toISOString(),
      }
    })

  } catch (error) {
    console.error('Get device error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}