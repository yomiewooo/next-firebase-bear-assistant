import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { db, collection, getDocs, query, orderBy, limit } from '@/lib/firebase'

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
    const page = parseInt(searchParams.get('page') || '1')
    const limitCount = parseInt(searchParams.get('limit') || '20')

    // Query users
    const usersQuery = query(
      collection(db, 'users'),
      orderBy('createdAt', 'desc'),
      limit(limitCount)
    )

    const usersSnapshot = await getDocs(usersQuery)
    const users: any[] = []

    // For each user, get their devices
    for (const userDoc of usersSnapshot.docs) {
      try {
        const devicesQuery = query(collection(db, 'users', userDoc.id, 'devices'))
        const devicesSnapshot = await getDocs(devicesQuery)

        const devices = devicesSnapshot.docs.map(deviceDoc => {
          const data = deviceDoc.data()
          return {
            id: deviceDoc.id,
            deviceToken: data.deviceToken,
            timezoneOffset: data.timezoneOffset,
            platform: data.platform,
            status: data.status,
            registeredAt: data.registeredAt?.toDate().toISOString(),
            lastActiveAt: data.lastActiveAt?.toDate().toISOString(),
          }
        })

        users.push({
          id: userDoc.id,
          ...userDoc.data(),
          createdAt: userDoc.data().createdAt?.toDate().toISOString(),
          devices,
          deviceCount: devices.length,
          activeDevices: devices.filter(d => d.status === 'active').length,
        })
      } catch (error) {
        console.error(`Error fetching devices for user ${userDoc.id}:`, error)
        users.push({
          id: userDoc.id,
          ...userDoc.data(),
          createdAt: userDoc.data().createdAt?.toDate().toISOString(),
          devices: [],
          deviceCount: 0,
          activeDevices: 0,
          error: 'Failed to fetch devices'
        })
      }
    }

    // Get total stats
    const totalUsers = usersSnapshot.size
    const totalDevices = users.reduce((sum, user) => sum + user.deviceCount, 0)
    const totalActiveDevices = users.reduce((sum, user) => sum + user.activeDevices, 0)

    return NextResponse.json({
      success: true,
      data: {
        users,
        pagination: {
          page,
          limit: limitCount,
          total: totalUsers,
        },
        stats: {
          totalUsers,
          totalDevices,
          totalActiveDevices,
          averageDevicesPerUser: totalUsers > 0 ? (totalDevices / totalUsers).toFixed(2) : 0,
        }
      }
    })

  } catch (error) {
    console.error('Admin users fetch error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}