# Cute Bear Assistant - Setup Guide

This guide will help you set up the Cute Bear Assistant backend infrastructure for the mobile app MVP.

## 🎯 Project Overview

The Cute Bear Assistant backend provides:
- **Device Registration API** - Register iOS devices for push notifications
- **AI Summarization API** - Generate summaries for text/URL content
- **Scheduled Notification System** - Send random bear notifications 2-5 hours apart
- **Admin Dashboard** - Manage users and send manual notifications

## 📋 Prerequisites

- Node.js 18+ installed
- Firebase project with Firestore and Cloud Messaging
- Clerk authentication setup
- OpenAI API key
- Apple Developer Account (for iOS app setup)

## 🚀 Quick Setup

### 1. Environment Configuration

Copy the environment template and configure your variables:

```bash
cp .env.example .env
```

Update `.env` with your actual values:

```env
# Firebase (Web App Config)
NEXT_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project_id.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id

# Firebase Admin (for FCM)
FIREBASE_SERVICE_ACCOUNT_KEY='{"type":"service_account","project_id":"your_project_id",...}'

# Clerk Authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...

# OpenAI
OPENAI_API_KEY=sk-...

# Cron Job Security
CRON_SECRET=your_random_secret_key_32_chars_long

# App Configuration
NODE_ENV=development
NEXTAUTH_URL=http://localhost:3000
```

### 2. Firebase Service Account Key

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project
3. Go to Project Settings → Service Accounts
4. Click "Generate new private key"
5. Download the JSON file and copy its contents to `FIREBASE_SERVICE_ACCOUNT_KEY`

### 3. Clerk Setup

1. Go to [Clerk Dashboard](https://dashboard.clerk.com/)
2. Create a new application or use existing
3. Copy the publishable and secret keys to your `.env`
4. Configure your allowed redirect URLs to include `http://localhost:3000`

### 4. Install Dependencies

```bash
npm install
```

### 5. Start Development Server

```bash
npm run dev
```

Visit `http://localhost:3000` to see the application.

## 📡 API Endpoints

### Device Registration
- **POST** `/api/device/register`
- **GET** `/api/device/register?deviceId=xxx`

```json
POST /api/device/register
{
  "deviceToken": "apns_device_token",
  "deviceId": "unique_device_id",
  "timezoneOffset": -240, // UTC offset in minutes
  "platform": "ios",
  "appVersion": "1.0.0",
  "deviceModel": "iPhone 14 Pro"
}
```

### AI Summarization
- **POST** `/api/summarize`

```json
POST /api/summarize
{
  "content": "Text to summarize or omit if using URL",
  "url": "https://example.com/article",
  "format": "both", // keypoints | summary | both
  "maxLength": 300
}
```

### Scheduled Notifications
- **POST** `/api/cron/send-notifications`

```bash
curl -X POST http://localhost:3000/api/cron/send-notifications \
  -H "Authorization: Bearer YOUR_CRON_SECRET"
```

### Admin APIs
- **GET** `/api/admin/users` - List all users and devices
- **POST** `/api/admin/send-notification` - Send manual notifications

## 🔧 Admin Dashboard

Access the admin dashboard at `http://localhost:3000/admin` (requires authentication).

Features:
- View user statistics
- Monitor registered devices
- Send manual notifications
- Real-time device status

## ⏰ Scheduling Notifications

### Vercel Cron Setup

1. Deploy to Vercel
2. Add a `vercel.json` file:

```json
{
  "crons": [
    {
      "path": "/api/cron/send-notifications",
      "schedule": "0 * * * *"
    }
  ]
}
```

3. Set `CRON_SECRET` environment variable in Vercel
4. The cron job will run every hour and send notifications based on random timing

### Alternative: GitHub Actions

Create `.github/workflows/notifications.yml`:

```yaml
name: Send Bear Notifications
on:
  schedule:
    - cron: '0 * * * *' # Every hour
jobs:
  send-notifications:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Send notifications
        run: |
          curl -X POST ${{ secrets.API_URL }}/api/cron/send-notifications \
            -H "Authorization: Bearer ${{ secrets.CRON_SECRET }}"
```

## 🐻 Bear Notification Content

The system includes pre-defined cute bear messages:

- "Hi there! 🐻" - "Just wanted to brighten your day with a smile!"
- "Bear Hug Time! 🤗" - "Sending you a warm, fuzzy bear hug right now!"
- "Friendly Reminder ✨" - "You're doing amazing! Keep up the great work!"
- And more...

## 📱 iOS App Integration

For the iOS app integration, you'll need to:

1. **Configure Firebase in Xcode**:
   - Add `GoogleService-Info.plist`
   - Enable Push Notifications capability
   - Add Background Modes: Remote notifications

2. **Request Push Permissions**:
   ```swift
   import FirebaseMessaging

   func requestNotificationPermission() {
       UNUserNotificationCenter.current().requestAuthorization(options: [.alert, .badge, .sound]) { granted, error in
           if granted {
               Messaging.messaging().token { token, error in
                   // Register token with your backend
               }
           }
       }
   }
   ```

3. **Register Device**:
   ```swift
   func registerDevice(token: String) {
       guard let url = URL(string: "https://your-api.com/api/device/register") else { return }

       var request = URLRequest(url: url)
       request.httpMethod = "POST"
       request.setValue("Bearer \(clerkToken)", forHTTPHeaderField: "Authorization")
       request.setValue("application/json", forHTTPHeaderField: "Content-Type")

       let body: [String: Any] = [
           "deviceToken": token,
           "deviceId": UIDevice.current.identifierForVendor?.uuidString ?? "",
           "timezoneOffset": TimeZone.current.secondsFromGMT() / 60,
           "platform": "ios"
       ]

       request.httpBody = try? JSONSerialization.data(withJSONObject: body)

       URLSession.shared.dataTask(with: request) { data, response, error in
           // Handle response
       }.resume()
   }
   ```

## 🔍 Monitoring and Debugging

### Check Notification Status

```bash
# Test the notification endpoint
curl -X POST http://localhost:3000/api/cron/send-notifications \
  -H "Authorization: Bearer your_secret"
```

### View Device Registration

```bash
curl http://localhost:3000/api/device/register?deviceId=your_device_id \
  -H "Authorization: Bearer your_clerk_token"
```

### Test Summarization

```bash
curl -X POST http://localhost:3000/api/summarize \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer your_clerk_token" \
  -d '{"content": "Your text to summarize"}'
```

## 🚨 Common Issues

### 1. FCM Not Working
- Ensure `FIREBASE_SERVICE_ACCOUNT_KEY` is valid JSON
- Check that the service account has "Firebase Cloud Messaging Admin" API enabled
- Verify device tokens are valid (not expired)

### 2. Clerk Authentication Issues
- Ensure both publishable and secret keys are correct
- Check that your application URL is in Clerk's allowed origins
- Verify JWT token is being passed in API requests

### 3. OpenAI API Errors
- Check that `OPENAI_API_KEY` is valid and has credits
- Monitor rate limits (current implementation: 20 requests/minute per user)
- Handle API outages gracefully in your iOS app

### 4. Timezone Issues
- Ensure iOS app sends correct UTC offset in minutes
- Test with devices in different timezones
- Verify notification timing respects local time (9 AM - 11 PM)

## 📊 Analytics

Monitor your app's performance through:

- **Admin Dashboard**: User counts, device statistics
- **Firebase Console**: FCM delivery rates, error tracking
- **Clerk Dashboard**: Authentication events, user activity
- **OpenAI Dashboard**: API usage, costs

## 🧪 Testing

### Local Testing

1. **Test device registration**:
   ```bash
   npm run dev
   # Use Postman/Insomnia to test POST /api/device/register
   ```

2. **Test summarization**:
   ```bash
   # Test with different content types and URLs
   curl -X POST http://localhost:3000/api/summarize \
     -H "Content-Type: application/json" \
     -H "Authorization: Bearer test_token" \
     -d '{"content": "Test article content here..."}'
   ```

3. **Test notifications**:
   ```bash
   # Trigger manual notification job
   curl -X POST http://localhost:3000/api/cron/send-notifications \
     -H "Authorization: Bearer your_cron_secret"
   ```

## 🚀 Deployment

### Vercel Deployment

1. Connect your GitHub repository to Vercel
2. Configure all environment variables in Vercel dashboard
3. Deploy automatically on push to main branch
4. Set up custom domain if desired

### Production Checklist

- [ ] All environment variables configured
- [ ] Firebase service account has correct permissions
- [ ] Clerk production keys configured
- [ ] OpenAI API key has sufficient credits
- [ ] Cron job secret is strong and unique
- [ ] Custom domain SSL configured
- [ ] Error monitoring set up (Sentry, etc.)
- [ ] Backup strategy for Firestore data

## 📚 Next Steps

After completing the backend setup:

1. **Develop iOS App**: Create SwiftUI app with Firebase integration
2. **Share Extension**: Implement iOS share extension for summarization
3. **Notification Extensions**: Add rich notification support
4. **Testing**: Set up comprehensive testing suite
5. **Monitoring**: Implement detailed analytics and logging

## 🆘 Support

For issues and questions:

1. Check the [GitHub Issues](https://github.com/yomiewooo/next-firebase-bear-assistant/issues)
2. Review the [Firebase Documentation](https://firebase.google.com/docs)
3. Consult the [Clerk Documentation](https://clerk.com/docs)
4. Refer to the [OpenAI API Documentation](https://platform.openai.com/docs)

---

**Happy coding! 🐻✨**