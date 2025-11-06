# Quick Start Guide

## Step 1: Backend Setup

1. Open terminal and navigate to backend folder:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create .env file (copy from .env.example or create manually):
```bash
# Windows PowerShell
Copy-Item .env.example .env

# Or manually create .env file with:
PORT=5000
MONGODB_URI=mongodb+srv://waheedmurtaza55_db_user:WkH4saZ4Dt6iM51o@assignment.ejfpxpo.mongodb.net/project_management
JWT_SECRET=your_super_secret_jwt_key_2024_secure_random_string
JWT_EXPIRE=7d
```

4. Start the backend server:
```bash
npm start
```

You should see: "MongoDB Connected" and "Server running on port 5000"

## Step 2: Frontend Setup

1. Open a NEW terminal window and navigate to frontend folder:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the frontend development server:
```bash
npm run dev
```

You should see the app running on `http://localhost:3000`

## Step 3: Create Admin User

Before using the app, create an admin account:

1. In the backend terminal, run:
```bash
npm run create-admin
```

2. You'll see the admin credentials:
   - **Email**: `admin@projecthub.com`
   - **Password**: `admin123`

3. The admin user is now created and ready to use!

## Step 4: First Use

1. Open your browser and go to `http://localhost:3000`
2. You can now:
   - **Login as Admin**: Use the credentials from Step 3
   - **Register New Users**: Click "Sign up" to create user or moderator accounts
   - **Note**: Regular registration only allows User or Moderator roles (not Admin)

3. After login, you'll see the dashboard with full access based on your role

## Troubleshooting

- **MongoDB Connection Error**: Check your internet connection and verify the MongoDB URI is correct
- **Port Already in Use**: Change the PORT in backend/.env file
- **Frontend Not Loading**: Make sure backend is running first
- **CORS Errors**: Ensure backend is running on port 5000

## Notes

- Keep both terminals open (backend and frontend) while developing
- The MongoDB connection string is already configured
- All passwords are hashed using bcrypt
- JWT tokens expire after 7 days

