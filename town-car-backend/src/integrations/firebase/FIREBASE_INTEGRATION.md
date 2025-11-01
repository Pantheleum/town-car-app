# Firebase Integration

## Overview

Firebase integration provides push notifications (FCM), authentication, and cloud storage capabilities for the Town Car application.

## Components

### 1. firebase.js
Core Firebase Admin SDK initialization and configuration.

### 2. fcm.js
Firebase Cloud Messaging for push notifications to mobile devices.

### 3. firebaseAuth.js
Firebase Authentication for user management and token verification.

### 4. storage.js
Firebase Cloud Storage for file upload, download, and management.

## Setup Instructions

### 1. Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add project"
3. Enter project name: `town-car-production`
4. Enable Google Analytics (optional)
5. Create project

### 2. Enable Firebase Services

#### Enable Cloud Messaging (FCM)
1. Go to Project Settings > Cloud Messaging
2. Note your Server Key and Sender ID
3. For Android: Add SHA-1 and SHA-256 certificates
4. For iOS: Upload APNs certificate

#### Enable Authentication (Optional)
1. Go to Authentication > Sign-in method
2. Enable Email/Password
3. Enable other providers as needed (Google, Facebook, etc.)

#### Enable Cloud Storage
1. Go to Storage
2. Click "Get Started"
3. Choose security rules (start in test mode for development)
4. Select storage location
5. Note your storage bucket name

### 3. Generate Service Account Key

1. Go to Project Settings > Service Accounts
2. Click "Generate new private key"
3. Save the JSON file securely
4. Move it to: `town-car-backend/config/firebase-service-account.json`
5. **NEVER commit this file to version control**

### 4. Environment Variables

Add these variables to your `.env` file:

```bash
# Firebase Configuration
FIREBASE_SERVICE_ACCOUNT_PATH=./config/firebase-service-account.json
FIREBASE_DATABASE_URL=https://your-project-id.firebaseio.com
FIREBASE_STORAGE_BUCKET=your-project-id.appspot.com
```

For alternative configuration (without service account file):

```bash
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project-id.iam.gserviceaccount.com
```

### 5. Configure Mobile Apps

#### Android Configuration
1. Add `google-services.json` to `android/app/` directory
2. Update `android/build.gradle`
3. Update `android/app/build.gradle`

#### iOS Configuration
1. Add `GoogleService-Info.plist` to iOS project
2. Update Podfile
3. Configure APNs certificates

## Usage Examples

### Push Notifications

#### Send to Single User
```javascript
const fcmService = require('./integrations/firebase/fcm');

// Send notification to user
await fcmService.sendToUser(
  'user-123',
  'Appointment Confirmed',
  'Your appointment is scheduled for tomorrow at 10:00 AM',
  {
    appointmentId: 'appt-456',
    type: 'appointment_confirmation'
  }
);
```

#### Send to Multiple Users
```javascript
// Send to multiple device tokens
const tokens = ['token1', 'token2', 'token3'];
await fcmService.sendMulticast(
  tokens,
  'New Promotion',
  '20% off on all services this week!',
  { type: 'promotion', code: 'SAVE20' }
);
```

#### Send to All Users with Role
```javascript
// Send to all mechanics
await fcmService.sendToRole(
  'mechanic',
  'New Appointment',
  'A new appointment has been scheduled',
  { appointmentId: 'appt-789' }
);
```

#### Topic-Based Notifications
```javascript
// Subscribe users to topic
await fcmService.subscribeToTopic(['token1', 'token2'], 'promotions');

// Send to topic
await fcmService.sendToTopic(
  'promotions',
  'Special Offer',
  'Limited time discount on oil changes!'
);
```

### Authentication

#### Verify ID Token
```javascript
const firebaseAuth = require('./integrations/firebase/firebaseAuth');

// Verify token from mobile app
const decodedToken = await firebaseAuth.verifyIdToken(idToken);
console.log(decodedToken.uid, decodedToken.email);
```

#### Create User
```javascript
const user = await firebaseAuth.createUser({
  email: 'user@example.com',
  password: 'SecurePassword123',
  displayName: 'John Doe',
  phoneNumber: '+1234567890'
});
```

#### Create Custom Token
```javascript
// Create token for user to authenticate on mobile
const customToken = await firebaseAuth.createCustomToken(
  'user-123',
  { role: 'customer', premium: true }
);
```

### Cloud Storage

#### Upload File
```javascript
const storageService = require('./integrations/firebase/storage');

// Upload from buffer
const result = await storageService.uploadFile(
  fileBuffer,
  'profile-pictures/user-123.jpg',
  {
    contentType: 'image/jpeg',
    public: true,
    size: fileBuffer.length
  }
);

console.log(result.downloadURL);
```

#### Get Download URL
```javascript
const url = await storageService.getDownloadURL('invoices/invoice-123.pdf');
```

#### Delete File
```javascript
await storageService.deleteFile('temp/old-file.jpg');
```

#### List Files
```javascript
const files = await storageService.listFiles('invoices/', {
  maxResults: 100
});

files.forEach(file => {
  console.log(file.name, file.size, file.contentType);
});
```

## FCM Token Management

### Save User Token (Mobile App)

When user logs in on mobile app, save their FCM token:

```javascript
const fcmService = require('./integrations/firebase/fcm');

// In login/registration endpoint
await fcmService.saveUserToken(userId, fcmToken);
```

### Mobile App Implementation

#### React Native (Expo)
```javascript
import * as Notifications from 'expo-notifications';

// Request permission
const { status } = await Notifications.requestPermissionsAsync();

// Get FCM token
const token = (await Notifications.getExpoPushTokenAsync()).data;

// Send to backend
await api.post('/users/fcm-token', { token });
```

#### React Native (Firebase)
```javascript
import messaging from '@react-native-firebase/messaging';

// Request permission
await messaging().requestPermission();

// Get FCM token
const token = await messaging().getToken();

// Send to backend
await api.post('/users/fcm-token', { token });
```

## Testing Push Notifications

### Test with cURL
```bash
curl -X POST http://localhost:3000/api/v1/notifications/test \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "user-123",
    "title": "Test Notification",
    "body": "This is a test message"
  }'
```

### Test Script
```javascript
// scripts/test-integrations/test-firebase.js
const fcmService = require('../src/integrations/firebase/fcm');

async function testNotification() {
  const token = 'user-fcm-token-here';

  await fcmService.sendPushNotification(
    token,
    'Test Notification',
    'This is a test message from the backend',
    { type: 'test' }
  );

  console.log('Test notification sent!');
}

testNotification();
```

## Firebase Console Monitoring

### Cloud Messaging
- View delivery stats
- Monitor token registrations
- Check error rates

### Storage
- View storage usage
- Monitor bandwidth
- Set storage rules

### Authentication
- View active users
- Monitor sign-ins
- Check authentication errors

## Security Rules

### Storage Rules (Development)
```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /{allPaths=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

### Storage Rules (Production)
```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    // Profile pictures
    match /profile-pictures/{userId}/{fileName} {
      allow read: if true;
      allow write: if request.auth != null && request.auth.uid == userId;
    }

    // Invoices
    match /invoices/{invoiceId} {
      allow read: if request.auth != null;
      allow write: if request.auth.token.role == 'admin';
    }

    // Public files
    match /public/{fileName} {
      allow read: if true;
      allow write: if request.auth.token.role == 'admin';
    }
  }
}
```

## Best Practices

### Push Notifications
1. **Don't spam**: Limit notification frequency
2. **Personalize**: Use user's name and relevant data
3. **Timing**: Send at appropriate times (not late night)
4. **Actionable**: Include clear call-to-action
5. **Handle errors**: Remove invalid tokens automatically
6. **Test thoroughly**: Test on both Android and iOS

### Storage
1. **Organize files**: Use logical folder structure
2. **Validate uploads**: Check file size and type
3. **Clean up**: Delete unused files regularly
4. **Use signed URLs**: For private files
5. **Optimize images**: Compress before upload
6. **Set expiration**: For temporary files

### Authentication
1. **Verify tokens**: Always verify ID tokens on backend
2. **Set custom claims**: For role-based access control
3. **Monitor sessions**: Track unusual activity
4. **Revoke tokens**: On password change or suspicious activity

## Cost Estimates

### Firebase Spark Plan (Free)
- FCM: Unlimited messages
- Storage: 5 GB
- Authentication: Unlimited

### Firebase Blaze Plan (Pay as you go)
- FCM: Unlimited messages (free)
- Storage: $0.026 per GB stored, $0.12 per GB downloaded
- Authentication: Free for most use cases

### Monthly Estimates
For 10,000 active users:
- Push notifications: **Free**
- Storage (1 GB): **$0.026/month**
- Authentication: **Free**
- Total: **~$0.03 - $5/month**

Storage costs depend on:
- Number of files uploaded
- File sizes
- Download frequency

## Troubleshooting

### Push Notifications Not Received

1. **Check token validity**: Tokens expire or become invalid
2. **Verify permissions**: User must grant notification permission
3. **Check device settings**: Notifications may be disabled
4. **Test with Firebase Console**: Send test message from console
5. **Check logs**: Review server logs for errors
6. **Verify FCM credentials**: Ensure service account is correct

### Storage Upload Fails

1. **Check file size**: May exceed limits
2. **Verify permissions**: Check storage rules
3. **Check content type**: Must be valid MIME type
4. **Verify bucket name**: Ensure correct bucket
5. **Check network**: Ensure stable connection

### Authentication Errors

1. **Verify service account**: Check JSON file is valid
2. **Check token expiration**: Tokens expire after 1 hour
3. **Verify project ID**: Must match Firebase project
4. **Check user existence**: User must exist in Firebase

## Production Checklist

- [ ] Service account JSON file secured (not in version control)
- [ ] Environment variables configured
- [ ] Firebase project in production mode
- [ ] Storage security rules updated for production
- [ ] APNs certificates configured (iOS)
- [ ] SHA certificates added (Android)
- [ ] Monitoring and alerts set up
- [ ] Backup strategy for storage files
- [ ] Rate limiting configured for API calls
- [ ] Error handling and logging implemented
- [ ] FCM token refresh mechanism implemented
- [ ] Notification preferences system implemented

## Support and Resources

- [Firebase Documentation](https://firebase.google.com/docs)
- [FCM Documentation](https://firebase.google.com/docs/cloud-messaging)
- [Firebase Storage Documentation](https://firebase.google.com/docs/storage)
- [Firebase Admin SDK](https://firebase.google.com/docs/admin/setup)
- [Firebase Support](https://firebase.google.com/support)

## Next Steps

1. Integrate FCM with appointment notifications
2. Implement storage for profile pictures and documents
3. Set up analytics tracking
4. Configure deep linking for notifications
5. Implement notification preferences
6. Set up automated cleanup for old files
