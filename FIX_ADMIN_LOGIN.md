# Fix Admin Login Issue

If you're getting "Invalid credentials" error, follow these steps:

## Step 1: Reset Admin Password

In the `backend` folder, run this command:

```bash
npm run reset-admin
```

This will:
- Create the admin user if it doesn't exist
- Reset the password to `admin123` if it exists
- Show you the credentials

## Step 2: Verify Admin Exists

To check if the admin user is in the database:

```bash
npm run verify-admin
```

This will show you if the admin user exists and its details.

## Step 3: Make Sure Backend is Running

Before logging in, make sure your backend server is running:

```bash
cd backend
npm start
```

You should see:
- "MongoDB Connected"
- "Server running on port 5000"

## Step 4: Try Login Again

1. Go to `http://localhost:3000`
2. Click "Sign in"
3. Enter:
   - Email: `admin@projecthub.com`
   - Password: `admin123`

## Still Not Working?

### Check the email format
Make sure you're using: `admin@projecthub.com` (lowercase, no spaces)

### Check backend connection
Open browser console (F12) and check if there are any errors when clicking "Sign in"

### Check backend logs
Look at your backend terminal for any error messages

### Try creating a new user
Try registering a new user with a different email to see if the authentication system is working at all

