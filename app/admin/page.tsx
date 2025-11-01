"use client"

import { useState, useEffect } from 'react'
import { useAuth } from '@clerk/nextjs'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useToast } from '@/hooks/use-toast'
import { Bell, Users, Send, Smartphone, Activity } from 'lucide-react'

interface User {
  id: string
  email?: string
  createdAt: string
  devices: Device[]
  deviceCount: number
  activeDevices: number
}

interface Device {
  id: string
  deviceToken: string
  timezoneOffset: number
  platform: 'ios' | 'android'
  status: string
  registeredAt: string
  lastActiveAt: string
}

interface UsersResponse {
  success: boolean
  data: {
    users: User[]
    stats: {
      totalUsers: number
      totalDevices: number
      totalActiveDevices: number
      averageDevicesPerUser: string
    }
  }
}

export default function AdminDashboard() {
  const { isLoaded, userId } = useAuth()
  const { toast } = useToast()
  const [users, setUsers] = useState<User[]>([])
  const [stats, setStats] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [sendingNotification, setSendingNotification] = useState(false)

  // Manual notification form state
  const [notificationForm, setNotificationForm] = useState({
    title: '',
    body: '',
    sendToAll: true,
    includeBearAnimation: true,
    customAnimationUrl: '',
  })

  useEffect(() => {
    if (isLoaded && userId) {
      fetchUsers()
    }
  }, [isLoaded, userId])

  const fetchUsers = async () => {
    try {
      const response = await fetch('/api/admin/users')
      const data: UsersResponse = await response.json()

      if (data.success) {
        setUsers(data.data.users)
        setStats(data.data.stats)
      } else {
        throw new Error('Failed to fetch users')
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to fetch users data',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  const handleSendNotification = async () => {
    setSendingNotification(true)
    try {
      const response = await fetch('/api/admin/send-notification', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(notificationForm),
      })

      const data = await response.json()

      if (data.success) {
        toast({
          title: 'Success!',
          description: `Sent ${data.results.successful} notifications successfully. ${data.results.failed} failed.`,
        })
      } else {
        throw new Error(data.error || 'Failed to send notifications')
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to send notifications',
        variant: 'destructive',
      })
    } finally {
      setSendingNotification(false)
    }
  }

  if (!isLoaded || !userId) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900"></div>
          <p className="mt-4 text-gray-600">Loading admin dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto p-6 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
          <p className="text-muted-foreground">
            Manage users and send notifications for the Cute Bear Assistant
          </p>
        </div>
        <Badge variant="secondary" className="text-sm">
          <Activity className="w-4 h-4 mr-1" />
          Live
        </Badge>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalUsers}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Devices</CardTitle>
              <Smartphone className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalDevices}</div>
              <p className="text-xs text-muted-foreground">
                {stats.totalActiveDevices} active
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg Devices/User</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.averageDevicesPerUser}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Rate</CardTitle>
              <Bell className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {stats.totalDevices > 0
                  ? Math.round((stats.totalActiveDevices / stats.totalDevices) * 100)
                  : 0}%
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <Tabs defaultValue="notifications" className="space-y-6">
        <TabsList>
          <TabsTrigger value="notifications">Send Notifications</TabsTrigger>
          <TabsTrigger value="users">Manage Users</TabsTrigger>
        </TabsList>

        <TabsContent value="notifications">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Send className="w-5 h-5" />
                Send Manual Notification
              </CardTitle>
              <CardDescription>
                Send a custom notification to all users or specific users
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Title (optional - random if empty)</Label>
                  <Input
                    id="title"
                    placeholder="Hi there! 🐻"
                    value={notificationForm.title}
                    onChange={(e) => setNotificationForm(prev => ({ ...prev, title: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="body">Body (optional - random if empty)</Label>
                  <Textarea
                    id="body"
                    placeholder="Just wanted to brighten your day with a smile!"
                    value={notificationForm.body}
                    onChange={(e) => setNotificationForm(prev => ({ ...prev, body: e.target.value }))}
                    rows={3}
                  />
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  id="sendToAll"
                  checked={notificationForm.sendToAll}
                  onCheckedChange={(checked) => setNotificationForm(prev => ({ ...prev, sendToAll: checked }))}
                />
                <Label htmlFor="sendToAll">Send to all users</Label>
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  id="includeBearAnimation"
                  checked={notificationForm.includeBearAnimation}
                  onCheckedChange={(checked) => setNotificationForm(prev => ({ ...prev, includeBearAnimation: checked }))}
                />
                <Label htmlFor="includeBearAnimation">Include bear animation</Label>
              </div>

              {notificationForm.includeBearAnimation && (
                <div className="space-y-2">
                  <Label htmlFor="customAnimationUrl">Custom Animation URL (optional)</Label>
                  <Input
                    id="customAnimationUrl"
                    type="url"
                    placeholder="https://example.com/bear-animation.gif"
                    value={notificationForm.customAnimationUrl}
                    onChange={(e) => setNotificationForm(prev => ({ ...prev, customAnimationUrl: e.target.value }))}
                  />
                </div>
              )}

              <Button
                onClick={handleSendNotification}
                disabled={sendingNotification}
                className="w-full"
              >
                {sendingNotification ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Sending...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4 mr-2" />
                    Send Notification
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="users">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5" />
                Users & Devices
              </CardTitle>
              <CardDescription>
                View all registered users and their devices
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {users.map((user) => (
                  <div key={user.id} className="border rounded-lg p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-medium">{user.email || user.id}</h3>
                        <p className="text-sm text-muted-foreground">
                          Registered {new Date(user.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Badge variant="outline">
                          {user.deviceCount} devices
                        </Badge>
                        <Badge variant={user.activeDevices > 0 ? "default" : "secondary"}>
                          {user.activeDevices} active
                        </Badge>
                      </div>
                    </div>

                    {user.devices.length > 0 && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {user.devices.map((device) => (
                          <div key={device.id} className="border rounded p-3 bg-muted/20">
                            <div className="flex items-center justify-between mb-2">
                              <Badge variant={device.status === 'active' ? 'default' : 'secondary'}>
                                {device.status}
                              </Badge>
                              <Badge variant="outline">
                                {device.platform.toUpperCase()}
                              </Badge>
                            </div>
                            <p className="text-xs text-muted-foreground mb-1">
                              Token: {device.deviceToken.substring(0, 20)}...
                            </p>
                            <p className="text-xs text-muted-foreground mb-1">
                              Timezone: UTC{device.timezoneOffset >= 0 ? '+' : ''}{device.timezoneOffset / 60}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              Last active: {new Date(device.lastActiveAt).toLocaleDateString()}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}

                {users.length === 0 && (
                  <div className="text-center py-8">
                    <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-medium">No users found</h3>
                    <p className="text-muted-foreground">
                      No users have registered yet.
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}