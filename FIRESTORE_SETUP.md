# Firestore Setup Guide

## Overview
Firestore is needed to store user OJT hours and other user data for your application.

## Step 1: Enable Firestore Database

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project (or create one if you haven't)
3. In the left sidebar, click on **Firestore Database**

## Step 2: Create Database

1. Click **Create database** button
2. Choose **Start in test mode** (for development)
   - This allows reads/writes for 30 days
   - You'll update security rules later
3. Click **Next**
4. Choose a Cloud Firestore location closest to your users:
   - Recommended: **us-central** (United States) or **asia-southeast1** (Singapore)
5. Click **Enable**

## Step 3: Configure Security Rules

1. In Firestore, go to the **Rules** tab
2. Replace the default rules with this:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can only read/write their own data
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
      
      // Allow users to read/write their own tasks subcollection
      match /tasks/{taskId} {
        allow read, write: if request.auth != null && request.auth.uid == userId;
      }
      
      // Allow users to read/write their own narratives subcollection
      match /narratives/{narrativeId} {
        allow read, write: if request.auth != null && request.auth.uid == userId;
      }
    }
    
    // Add more rules for other collections as needed
  }
}
```

3. Click **Publish**

### What These Rules Do:
- ✅ Authenticated users can only access their own user document
- ✅ Prevents users from reading/writing other users' data
- ✅ Provides security for your user data

## Step 4: Test Your Setup

After enabling Firestore, your app will automatically:
- ✅ Create user documents when they sign up
- ✅ Store OJT hours
- ✅ Retrieve user data to display in the header

## Step 5: Verify Firestore Works

1. Start your app: `npm run dev`
2. Sign in with Google
3. Enter your OJT hours when prompted
4. Go to Firebase Console → Firestore Database
5. You should see a `users` collection with your user document

## Current Firestore Structure

```
users/
  {userId}/
    - uid: "user-id"
    - email: "user@example.com"
    - displayName: "User Name"
    - photoURL: "profile-picture-url"
    - ojtHours: 500  ← Total OJT hours
    - ojtHoursUpdated: "2024-01-15T10:30:00.000Z"
    - createdAt: "2024-01-01T08:00:00.000Z"
```

## Troubleshooting

### Error: "Missing or insufficient permissions"
- **Solution**: Update your Firestore security rules (see Step 3)

### Error: "PERMISSION_DENIED"
- **Solution**: Check that you're authenticated and rules allow your user

### Data not appearing
- **Solution**: Check the Firestore console to verify data was created
- Check browser console for errors

## Security Notes

- ⚠️ Never expose security rules that allow global read/write
- ✅ Always validate data on the server side (when using backend)
- ✅ Update rules before production deployment
- ✅ Consider using Firebase Functions for complex operations

## Next Steps

After Firestore is set up:
1. Your app will prompt users for OJT hours on first sign-in
2. The hours will appear in the header after submission
3. Users can update hours by updating their profile (if implemented)

## Production Deployment

When deploying to production:
1. Update security rules to be more restrictive
2. Consider implementing user document validation
3. Set up database backups
4. Monitor usage and costs in Firebase Console


