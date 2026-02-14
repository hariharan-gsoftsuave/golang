# Firebase + Hasura Client Integration

A lightweight React + Vite application demonstrating end-to-end authentication and data flow using Firebase and Hasura GraphQL.

## 🎯 Features

- ✅ **Firebase Authentication**
  - Email/Password registration and login
  - Google Sign-In support
  - JWT token management

- ✅ **Hasura Integration**
  - GraphQL queries for user data
  - Firebase JWT in Authorization header
  - User profile management

- ✅ **User-Friendly UI**
  - Modern, responsive design
  - Loading states and error handling
  - Dashboard with auth status display

## 📁 Project Structure

```
client/
├── src/
│   ├── config/
│   │   ├── firebase.js           # Firebase initialization
│   │   └── hasura.js             # Hasura configuration
│   ├── services/
│   │   ├── authService.js        # Firebase auth methods
│   │   └── hasuraService.js      # GraphQL queries & mutations
│   ├── context/
│   │   └── AuthContext.jsx       # Auth state context provider
│   ├── hooks/
│   │   └── useAuth.js            # Custom auth hook
│   ├── components/
│   │   ├── Register.jsx          # Registration component
│   │   ├── Login.jsx             # Login component
│   │   ├── Dashboard.jsx         # Dashboard component
│   │   ├── Auth.css              # Auth styles
│   │   └── Dashboard.css         # Dashboard styles
│   ├── pages/
│   │   ├── AuthPage.jsx          # Auth page wrapper
│   │   └── AuthPage.css          # Page styles
│   ├── App.jsx                   # Main app component
│   ├── App.css                   # Global styles
│   └── main.jsx                  # Entry point
├── public/                       # Static assets
├── .env.example                  # Environment variables template
├── index.html                    # HTML template
├── vite.config.js                # Vite configuration
├── package.json                  # Dependencies
├── HASURA_SCHEMA.sql             # Hasura table schema
└── README.md                     # This file
```

## 🚀 Quick Start

### 1. Prerequisites

- **Node.js** 16+ and npm/yarn
- **Firebase Project** (with Web SDK enabled)
- **Hasura Instance** (local or cloud)
- **PostgreSQL Database** (for Hasura)

### 2. Installation

```bash
# Navigate to project
cd "e:/test projects/client"

# Install dependencies
npm install

# Copy environment template
cp .env.example .env.local
```

### 3. Configuration

#### Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Create a new project or select existing one
3. Go to **Project Settings** (gear icon)
4. Copy your Web SDK config values
5. Update `.env.local`:

```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

#### Google Sign-In Setup

1. In Firebase Console, go to **Develop > Authentication**
2. Click **Sign-in method**
3. Enable **Google** provider
4. Go to **Settings > Authorized domains** and add your domain

#### Hasura Setup

1. **Start Hasura and PostgreSQL** using Docker Compose (recommended):

```bash
cd "e:/test projects/client"
docker-compose up -d
```

This starts:
- PostgreSQL database (port 5432)
- Hasura GraphQL engine (port 8080)

2. **Open Hasura Console** at `http://localhost:8080` and create the users table:
   - Go to **Data → Create Table**
   - Table name: `users`
   - Use the schema from `HASURA_SCHEMA.sql`

3. **Configure JWT authentication** (optional but recommended):
   - Get your Firebase public key from:
     ```
     https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com
     ```
   - Update `docker-compose.yml`: uncomment and set `HASURA_GRAPHQL_JWT_SECRET`
   - Restart Hasura:
     ```bash
     docker-compose down
     docker-compose up -d
     ```

4. **Set up permissions** in Hasura Console:
   - Go to **Data → users → Permissions**
   - Configure insert/select/update rules for `user` role (see `HASURA_SCHEMA.sql`)

5. **Update `.env.local`**:

```env
VITE_HASURA_URL=http://localhost:8080/v1/graphql
VITE_HASURA_ADMIN_SECRET=your_hasura_admin_secret
```

### 4. Run the App

```bash
npm run dev
```

The app will start at `http://localhost:3000`

## 📋 Testing the Flow

### Register a New User

1. Click **"Register here"** link
2. Enter email and password
3. Click **"Register"**
4. Should see Dashboard with user info

### Login

1. Enter registered email/password
2. Click **"Login"**
3. Should see Dashboard with user data from Hasura

### Google Sign-In

1. Click **"Sign in with Google"**
2. Complete Google auth flow
3. Should be redirected to Dashboard

## 🔍 What Happens Behind the Scenes

### 1. Registration / Login Flow

```
Client                Firebase              Hasura
  |---Register/Login--->|
  |<--User + ID Token---|
  |                       
  (Store ID Token in Auth Context)
```

### 2. Dashboard Load

```
Client                Firebase        Hasura
  |--Get ID Token------>|
  |<--Firebase Token----|
  |
  |--Query with JWT Header------------>|
  |<--User Data from Postgres---------|
  |
  (Display user info + status)
```

### 3. Token Refresh

- ID Token is requested fresh on each Hasura query
- Firebase handles token expiration automatically

## 🔐 Security Features

- ✅ Secure JWT token exchange
- ✅ Passwords never sent to Hasura
- ✅ Row-level security via Hasura permissions
- ✅ Automatic token refresh
- ✅ Google Sign-In via Firebase

## 📊 Key Files

### Auth Service (`src/services/authService.js`)

- `registerUser(email, password)` - Register with email/password
- `loginUser(email, password)` - Login with email/password  
- `signInWithGoogle()` - Google Sign-In
- `logoutUser()` - Logout
- `getCurrentUserIdToken()` - Get current JWT token
- `setupAuthListener(callback)` - Listen for auth state changes

### Hasura Service (`src/services/hasuraService.js`)

- `fetchUserDetails(idToken)` - Get user profile
- `createOrUpdateUser(idToken, userId, email, displayName)` - Sync user to Hasura
- `fetchAllUsers(idToken)` - Get all users (admin)

### GraphQL Queries

See `HASURA_SCHEMA.sql` for available queries:

```graphql
# Get user profile
query GetUserDetails {
  users(limit: 1) {
    id
    email
    display_name
    created_at
  }
}

# Create/update user
mutation InsertUser($id: String!, $email: String!, $display_name: String!) {
  insert_users_one(...) { ... }
}
```

## 🐛 Troubleshooting

### "Firebase config is not initialized"
- Check `.env.local` has all Firebase config values
- Browser console should show the config on load

### "CORS error when calling Hasura"
- Ensure Hasura is running on `http://localhost:8080`
- Check network tab for full error message
- Verify JWT is in Authorization header: `Bearer <token>`

### "User not found in Hasura"
- Dashboard auto-creates user on first login
- Check Hasura console > Data > users table
- Verify row-level security permissions are correct

### "Google Sign-In doesn't work"
- Add your domain to Firebase Console > Settings > Authorized domains
- Check browser console for errors
- Ensure Google provider is enabled in Firebase

## 📚 Resources

- [Firebase Web SDK Docs](https://firebase.google.com/docs/web/setup)
- [Hasura Docs](https://hasura.io/docs)
- [Hasura JWT Auth](https://hasura.io/docs/latest/graphql/core/auth/authentication/jwt/)
- [React Documentation](https://react.dev)
- [Vite Documentation](https://vitejs.dev)

## 🤝 Support

For issues or questions:
1. Check the troubleshooting section above
2. Review Firebase and Hasura documentation
3. Check browser console for error details

## 📝 License

MIT
