# Firebase Setup Guide for Google Authentication

## Step 1: Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Create a project" or select an existing project
3. Enter your project name and follow the setup wizard

## Step 2: Enable Google Authentication

1. In your Firebase project, go to **Authentication** in the left sidebar
2. Click on the **Sign-in method** tab
3. Click on **Google** in the list of providers
4. Click **Enable** and configure:
   - **Project support email**: Choose your email
   - **Web SDK configuration**: This will be used in your app
5. Click **Save**

## Step 3: Get Your Firebase Configuration

1. In your Firebase project, click the gear icon ⚙️ next to "Project Overview"
2. Select **Project settings**
3. Scroll down to **Your apps** section
4. Click the web icon (</>) to add a web app
5. Register your app with a nickname
6. Copy the `firebaseConfig` object

## Step 4: Update Your Configuration

Replace the placeholder values in `src/firebase.js` with your actual Firebase configuration:

```javascript
const firebaseConfig = {
  apiKey: "your-actual-api-key",
  authDomain: "your-project-id.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project-id.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef123456"
};
```

## Step 5: Configure Authorized Domains

1. In Firebase Console, go to **Authentication** → **Settings**
2. Under **Authorized domains**, add your development and production domains:
   - `localhost` (for development)
   - `yourdomain.com` (for production)

## Step 6: Test Google Sign-in

1. Start your development server: `npm run dev`
2. Open the signup modal
3. Click "Continue with Google"
4. You should see a Google sign-in popup
5. Sign in with your Google account

## Environment Variables (Optional)

For better security, you can use environment variables. Create a `.env` file in your project root:

```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project_id.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

Then update `src/firebase.js` to use them:

```javascript
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};
```

## Troubleshooting

### Common Issues:

1. **"Firebase: Error (auth/popup-closed-by-user)"**
   - User closed the popup before completing sign-in
   - This is normal behavior

2. **"Firebase: Error (auth/unauthorized-domain)"**
   - Add your domain to authorized domains in Firebase Console

3. **"Firebase: Error (auth/network-request-failed)"**
   - Check your internet connection
   - Verify Firebase configuration

4. **Google Sign-in not working**
   - Ensure Google provider is enabled in Firebase Console
   - Check that your domain is authorized
   - Verify API key and project ID are correct

## Security Notes

- Never commit your Firebase API keys to version control
- Use environment variables for sensitive configuration
- Set up proper Firebase Security Rules
- Enable only the authentication methods you need
- Monitor authentication usage in Firebase Console

## Next Steps

After successful Google authentication:
1. Handle user data in your app
2. Set up user profiles and preferences
3. Implement sign-out functionality
4. Add user state management (e.g., with React Context)
5. Set up protected routes for authenticated users
