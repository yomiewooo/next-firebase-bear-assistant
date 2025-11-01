import { z } from 'zod'

const envSchema = z.object({
  // Firebase (Public)
  NEXT_PUBLIC_FIREBASE_API_KEY: z.string().min(1, 'Firebase API key is required'),
  NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: z.string().min(1, 'Firebase auth domain is required'),
  NEXT_PUBLIC_FIREBASE_PROJECT_ID: z.string().min(1, 'Firebase project ID is required'),
  NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET: z.string().optional(),
  NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID: z.string().optional(),
  NEXT_PUBLIC_FIREBASE_APP_ID: z.string().min(1, 'Firebase app ID is required'),

  // Firebase Admin (Private)
  FIREBASE_SERVICE_ACCOUNT_KEY: z.string().optional(),

  // Clerk Authentication
  NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: z.string().min(1, 'Clerk publishable key is required'),
  CLERK_SECRET_KEY: z.string().min(1, 'Clerk secret key is required'),

  // OpenAI
  OPENAI_API_KEY: z.string().min(1, 'OpenAI API key is required'),

  // Cron Job Security
  CRON_SECRET: z.string().min(10, 'Cron secret must be at least 10 characters').optional(),

  // App Configuration
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  NEXTAUTH_URL: z.string().optional(),
})

type Env = z.infer<typeof envSchema>

// Validate environment variables
function validateEnv(): Env {
  try {
    return envSchema.parse(process.env)
  } catch (error) {
    if (error instanceof z.ZodError) {
      const missingVars = error.errors.map(err => `${err.path.join('.')}: ${err.message}`).join('\n')
      throw new Error(`Environment validation failed:\n${missingVars}`)
    }
    throw error
  }
}

// Export validated environment variables
export const env = validateEnv()

// Environment check utilities
export const isDevelopment = env.NODE_ENV === 'development'
export const isProduction = env.NODE_ENV === 'production'
export const isTest = env.NODE_ENV === 'test'

// Feature flags based on environment
export const features = {
  // Enable verbose logging in development
  verboseLogging: isDevelopment,

  // Enable rate limiting in production
  rateLimiting: isProduction,

  // Enable strict validation in production
  strictValidation: isProduction,

  // Enable cron job security
  cronAuth: !!env.CRON_SECRET,
}

// Validate required Firebase Admin configuration
export function validateFirebaseAdmin(): boolean {
  if (!env.FIREBASE_SERVICE_ACCOUNT_KEY) {
    if (isProduction) {
      throw new Error('FIREBASE_SERVICE_ACCOUNT_KEY is required in production')
    } else {
      console.warn('FIREBASE_SERVICE_ACCOUNT_KEY not configured - FCM features will be limited')
      return false
    }
  }

  try {
    JSON.parse(env.FIREBASE_SERVICE_ACCOUNT_KEY)
    return true
  } catch (error) {
    throw new Error('FIREBASE_SERVICE_ACCOUNT_KEY is not valid JSON')
  }
}

// Validate OpenAI configuration
export function validateOpenAI(): boolean {
  if (!env.OPENAI_API_KEY) {
    throw new Error('OPENAI_API_KEY is required for summarization features')
  }
  return true
}

export default env