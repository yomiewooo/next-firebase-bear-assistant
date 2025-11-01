import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { z } from 'zod'
import { generateSummary, extractUrlContent } from '@/lib/ai'

// Summarization request schema
const SummarizationSchema = z.object({
  content: z.string().optional(),
  url: z.string().url().optional(),
  maxLength: z.number().min(50).max(1000).default(300),
  format: z.enum(['keypoints', 'summary', 'both']).default('both'),
})

// Rate limiting - simple in-memory store (in production, use Redis or similar)
const rateLimitStore = new Map<string, { count: number; resetTime: number }>()
const RATE_LIMIT_WINDOW = 60 * 1000 // 1 minute
const RATE_LIMIT_MAX_REQUESTS = 20 // 20 requests per minute

function checkRateLimit(userId: string): boolean {
  const now = Date.now()
  const userLimit = rateLimitStore.get(userId)

  if (!userLimit || now > userLimit.resetTime) {
    rateLimitStore.set(userId, { count: 1, resetTime: now + RATE_LIMIT_WINDOW })
    return true
  }

  if (userLimit.count >= RATE_LIMIT_MAX_REQUESTS) {
    return false
  }

  userLimit.count++
  return true
}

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

    // Check rate limiting
    if (!checkRateLimit(userId)) {
      return NextResponse.json(
        { error: 'Rate limit exceeded. Please try again later.' },
        { status: 429 }
      )
    }

    // Parse and validate request body
    const body = await request.json()
    const validatedData = SummarizationSchema.parse(body)

    // Validate that either content or URL is provided
    if (!validatedData.content && !validatedData.url) {
      return NextResponse.json(
        { error: 'Either content or URL must be provided' },
        { status: 400 }
      )
    }

    // Get content to summarize
    let contentToSummarize = validatedData.content
    if (validatedData.url && !contentToSummarize) {
      try {
        contentToSummarize = await extractUrlContent(validatedData.url)
      } catch (error) {
        console.error('URL extraction error:', error)
        return NextResponse.json(
          { error: 'Failed to extract content from URL' },
          { status: 400 }
        )
      }
    }

    if (!contentToSummarize || contentToSummarize.trim().length === 0) {
      return NextResponse.json(
        { error: 'No content available to summarize' },
        { status: 400 }
      )
    }

    // Check content length limits
    if (contentToSummarize.length > 10000) {
      contentToSummarize = contentToSummarize.substring(0, 10000) + '...'
    }

    // Generate summary
    const summary = await generateSummary(contentToSummarize)

    // Format response based on requested format
    let response: any = { success: true }

    switch (validatedData.format) {
      case 'keypoints':
        response.keyPoints = summary.keyPoints
        break
      case 'summary':
        response.summary = summary.summary
        break
      case 'both':
      default:
        response.keyPoints = summary.keyPoints
        response.summary = summary.summary
        break
    }

    // Add metadata
    response.metadata = {
      originalLength: contentToSummarize.length,
      processedAt: new Date().toISOString(),
      format: validatedData.format,
    }

    return NextResponse.json(response)

  } catch (error) {
    console.error('Summarization error:', error)

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          error: 'Validation error',
          details: error.errors
        },
        { status: 400 }
      )
    }

    // Handle OpenAI API errors
    if (error instanceof Error && error.message.includes('OpenAI')) {
      return NextResponse.json(
        { error: 'AI service temporarily unavailable. Please try again later.' },
        { status: 503 }
      )
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function GET() {
  return NextResponse.json({
    message: 'Summarization API endpoint',
    usage: {
      method: 'POST',
      body: {
        content: 'string (optional)',
        url: 'string (optional, valid URL)',
        maxLength: 'number (50-1000, default: 300)',
        format: 'string (keypoints|summary|both, default: both)'
      },
      authentication: 'Required (Clerk)',
      rateLimit: '20 requests per minute per user'
    }
  })
}