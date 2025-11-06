import fs from 'fs';
import path from 'path';

const envContent = `PORT=5000
MONGODB_URI=mongodb+srv://waheedmurtaza55_db_user:WkH4saZ4Dt6iM51o@assignment.ejfpxpo.mongodb.net/project_management
JWT_SECRET=your_super_secret_jwt_key_2024_secure_random_string
JWT_EXPIRE=7d
`;

const envPath = path.join(process.cwd(), '.env');

if (!fs.existsSync(envPath)) {
  fs.writeFileSync(envPath, envContent);
  console.log('.env file created successfully!');
} else {
  console.log('.env file already exists.');
}

