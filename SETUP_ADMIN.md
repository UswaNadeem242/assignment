# How to Create Admin User - Simple Steps

## Step 1: Make sure you have the .env file

Go to the `backend` folder and make sure you have a `.env` file with:
```
PORT=5000
MONGODB_URI=mongodb+srv://waheedmurtaza55_db_user:WkH4saZ4Dt6iM51o@assignment.ejfpxpo.mongodb.net/project_management
JWT_SECRET=your_super_secret_jwt_key_2024_secure_random_string
JWT_EXPIRE=7d
```

## Step 2: Open terminal in the backend folder

Navigate to the backend folder:
```bash
cd backend
```

## Step 3: Run the admin creation command

Type this command and press Enter:
```bash
npm run create-admin
```

## Step 4: Wait for success message

You should see:
```
✅ Connected to MongoDB

✅ Admin user created successfully!
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Email: admin@projecthub.com
Password: admin123
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

💡 You can now login with these credentials.
```

## Step 5: Login to the app

1. Start your frontend (if not already running):
   ```bash
   cd frontend
   npm run dev
   ```

2. Go to `http://localhost:3000` in your browser

3. Click "Sign in"

4. Enter:
   - **Email**: `admin@projecthub.com`
   - **Password**: `admin123`

5. Click "Sign In"

## That's it! 🎉

You're now logged in as Admin and have full access to:
- Manage users
- View all analytics
- Create and manage all projects
- Everything!

## Important Security Note

⚠️ **Please change the password after first login!**

You can do this by:
- Going to Users page
- Editing your admin user
- Or asking your instructor how to change it

