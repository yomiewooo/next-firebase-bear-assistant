"use client"

import { Hero } from '@/components/ui/animated-hero'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useAuth } from '@clerk/nextjs'
import Link from 'next/link'
import { Bell, Share2, Settings, Users, ArrowRight } from 'lucide-react'

export default function Home() {
  const { isSignedIn } = useAuth()

  return (
    <div className="min-h-screen">
      <Hero />

      {/* Features Section */}
      <section className="py-20 bg-gradient-to-b from-background to-muted/20">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">Cute Bear Assistant Features</h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              A delightful mobile experience that brings joy through randomized notifications and AI-powered content summarization.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
            <Card className="relative overflow-hidden">
              <CardHeader>
                <div className="w-12 h-12 bg-gradient-to-br from-pink-400 to-purple-500 rounded-lg flex items-center justify-center mb-4">
                  <Bell className="w-6 h-6 text-white" />
                </div>
                <CardTitle>Scheduled Bear Notifications</CardTitle>
                <CardDescription>
                  Random, cute bear notifications delivered between 9 AM - 11 PM local time to brighten your day
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  <Badge variant="secondary">2-5 hour intervals</Badge>
                  <Badge variant="secondary">Time zone aware</Badge>
                  <Badge variant="secondary">Rich animations</Badge>
                </div>
              </CardContent>
            </Card>

            <Card className="relative overflow-hidden">
              <CardHeader>
                <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-cyan-500 rounded-lg flex items-center justify-center mb-4">
                  <Share2 className="w-6 h-6 text-white" />
                </div>
                <CardTitle>AI-Powered Summarization</CardTitle>
                <CardDescription>
                  Share text or URLs from any app and get instant AI-generated key points and summaries
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  <Badge variant="secondary">Share extension</Badge>
                  <Badge variant="secondary">OpenAI powered</Badge>
                  <Badge variant="secondary">Instant results</Badge>
                </div>
              </CardContent>
            </Card>

            <Card className="relative overflow-hidden">
              <CardHeader>
                <div className="w-12 h-12 bg-gradient-to-br from-green-400 to-emerald-500 rounded-lg flex items-center justify-center mb-4">
                  <Users className="w-6 h-6 text-white" />
                </div>
                <CardTitle>Admin Dashboard</CardTitle>
                <CardDescription>
                  Manage users, view device statistics, and send manual notifications through the admin panel
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  <Badge variant="secondary">User analytics</Badge>
                  <Badge variant="secondary">Device tracking</Badge>
                  <Badge variant="secondary">Manual alerts</Badge>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* API Status */}
          <div className="text-center mb-16">
            <h3 className="text-2xl font-bold mb-8">API Endpoints Status</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardContent className="p-6 text-center">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  </div>
                  <h4 className="font-medium mb-1">Device Registration</h4>
                  <p className="text-sm text-muted-foreground">POST /api/device/register</p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6 text-center">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  </div>
                  <h4 className="font-medium mb-1">AI Summarization</h4>
                  <p className="text-sm text-muted-foreground">POST /api/summarize</p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6 text-center">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  </div>
                  <h4 className="font-medium mb-1">Scheduled Notifications</h4>
                  <p className="text-sm text-muted-foreground">POST /api/cron/send-notifications</p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6 text-center">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  </div>
                  <h4 className="font-medium mb-1">Admin API</h4>
                  <p className="text-sm text-muted-foreground">GET /api/admin/users</p>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Call to Action */}
          <div className="text-center">
            <Card className="max-w-2xl mx-auto bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
              <CardContent className="p-8">
                <h3 className="text-2xl font-bold mb-4">Ready to Get Started?</h3>
                <p className="text-muted-foreground mb-6">
                  Configure your environment variables and start using the Cute Bear Assistant platform today.
                </p>
                <div className="flex gap-4 justify-center">
                  {isSignedIn ? (
                    <Link href="/admin">
                      <Button size="lg" className="gap-2">
                        <Settings className="w-4 h-4" />
                        Admin Dashboard
                        <ArrowRight className="w-4 h-4" />
                      </Button>
                    </Link>
                  ) : (
                    <Button size="lg" disabled>
                      Sign in to access Admin
                    </Button>
                  )}
                  <a
                    href="https://github.com/yomiewooo/next-firebase-bear-assistant"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Button variant="outline" size="lg">
                      View Documentation
                    </Button>
                  </a>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </div>
  )
}
