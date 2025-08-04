# ZeroScope - Bug Bounty Platform

A comprehensive bug bounty platform inspired by HackerOne and Bugcrowd, built with React.js, Node.js, Express.js, and MySQL.

## 🚀 Features

### Core Functionality
- **User Authentication**: JWT-based authentication with role support (user, admin, organization)
- **Bug Bounty Programs**: Organizations can create and manage security programs
- **Report Submission**: Security researchers can submit detailed bug reports
- **Admin Dashboard**: Complete management interface for administrators
- **Messaging System**: Real-time communication between users and admins
- **Reward Tracking**: Comprehensive reward management system
- **File Upload**: Support for report attachments (PDF, images, documents)

### User Roles
- **Security Researchers (Users)**: Submit reports, track status, earn rewards
- **Organizations**: Create programs, review reports, manage scope
- **Administrators**: Full platform management, user oversight, report moderation

## 🛠️ Tech Stack

### Frontend
- **React.js** - User interface framework
- **Tailwind CSS** - Utility-first CSS framework
- **Axios** - HTTP client for API communication
- **React Router** - Client-side routing
- **React Hot Toast** - Toast notifications
- **Lucide React** - Icon library

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web application framework
- **MySQL** - Relational database
- **JWT** - JSON Web Token authentication
- **bcryptjs** - Password hashing
- **Multer** - File upload handling
- **Express Validator** - Input validation

## 📋 Prerequisites

Before running this application, make sure you have the following installed:

- **Node.js** (v16 or higher)
- **MySQL** (v8.0 or higher)
- **npm** or **yarn**

## 🚀 Installation & Setup

### 1. Clone the Repository
```bash
git clone <repository-url>
cd zeroscope
```

### 2. Install Dependencies
```bash
# Install root dependencies
npm install

# Install all dependencies (client + server)
npm run install-all
```

### 3. Database Setup

#### Create MySQL Database
```sql
CREATE DATABASE zeroscope_db;
```

#### Configure Environment Variables
Create a `.env` file in the `server/` directory:
```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database Configuration
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=zeroscope_db

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRES_IN=24h

# File Upload Configuration
UPLOAD_PATH=./uploads
MAX_FILE_SIZE=10485760
```

#### Initialize Database
```bash
cd server
npm run init-db
```

This will:
- Create all necessary tables
- Set up foreign key relationships
- Create a default admin user

### 4. Start the Application

#### Development Mode (Both Frontend and Backend)
```bash
npm run dev
```

#### Individual Services
```bash
# Start backend only
npm run server

# Start frontend only
npm run client
```

The application will be available at:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000

## 👤 Default Admin Account

After running the database initialization, you can log in with:

- **Email**: admin@zeroscope.com
- **Password**: admin123

## 📁 Project Structure

```
zeroscope/
├── client/                 # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── contexts/       # React contexts
│   │   ├── pages/          # Page components
│   │   └── index.js        # App entry point
│   └── package.json
├── server/                 # Node.js backend
│   ├── config/             # Configuration files
│   ├── middleware/         # Express middleware
│   ├── routes/             # API routes
│   ├── scripts/            # Database scripts
│   ├── uploads/            # File uploads
│   └── server.js           # Server entry point
├── package.json            # Root package.json
└── README.md
```

## 🔐 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile

### Programs
- `GET /api/programs` - Get all active programs
- `GET /api/programs/:id` - Get program by ID
- `POST /api/programs` - Create new program (organization only)
- `PUT /api/programs/:id` - Update program (organization only)
- `DELETE /api/programs/:id` - Delete program (organization only)

### Reports
- `GET /api/reports/my-reports` - Get user's reports
- `GET /api/reports/:id` - Get report by ID
- `POST /api/reports` - Submit new report
- `PUT /api/reports/:id/status` - Update report status (admin only)
- `PUT /api/reports/:id/severity` - Update report severity (admin only)

### Messages
- `GET /api/messages/report/:reportId` - Get messages for a report
- `POST /api/messages` - Send a message
- `GET /api/messages/conversations` - Get user's conversations

### Rewards
- `GET /api/rewards/my-rewards` - Get user's rewards
- `POST /api/rewards` - Create new reward (admin only)
- `PUT /api/rewards/:id/status` - Update reward status (admin only)

### Users
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update user profile
- `PUT /api/users/change-password` - Change password
- `GET /api/users/stats` - Get user statistics

## 🎯 Usage Guide

### For Security Researchers
1. **Register/Login**: Create an account as a "Security Researcher"
2. **Browse Programs**: View available bug bounty programs
3. **Submit Reports**: Create detailed security reports with attachments
4. **Track Progress**: Monitor report status and responses
5. **Earn Rewards**: Receive rewards for accepted findings

### For Organizations
1. **Register/Login**: Create an account as an "Organization"
2. **Create Programs**: Set up bug bounty programs with scope and rules
3. **Review Reports**: Evaluate submitted security reports
4. **Manage Communication**: Respond to researchers via messaging
5. **Track Metrics**: Monitor program performance

### For Administrators
1. **Login**: Use the default admin account
2. **Manage Users**: Oversee all platform users
3. **Moderate Reports**: Review and update report status/severity
4. **Assign Rewards**: Create and manage reward distributions
5. **Platform Oversight**: Monitor overall platform activity

## 🔧 Configuration

### Environment Variables

#### Required
- `DB_HOST` - MySQL host
- `DB_USER` - MySQL username
- `DB_PASSWORD` - MySQL password
- `DB_NAME` - Database name
- `JWT_SECRET` - Secret key for JWT tokens

#### Optional
- `PORT` - Server port (default: 5000)
- `NODE_ENV` - Environment (development/production)
- `JWT_EXPIRES_IN` - Token expiration (default: 24h)
- `UPLOAD_PATH` - File upload directory (default: ./uploads)
- `MAX_FILE_SIZE` - Maximum file size in bytes (default: 10MB)

## 🚀 Deployment

### Production Build
```bash
# Build frontend and start production server
npm run build:prod

# Or build separately
npm run build
npm run start:prod
```

### Production Environment Setup
1. **Set Production Environment**
   ```bash
   export NODE_ENV=production
   ```

2. **Update Environment Variables**
   ```env
   NODE_ENV=production
   JWT_SECRET=your_very_secure_production_jwt_secret
   DB_PASSWORD=your_production_db_password
   ```

3. **Database Migration**
   ```bash
   cd server && npm run init-db
   ```

4. **File Permissions**
   ```bash
   mkdir -p server/uploads
   chmod 755 server/uploads
   ```

### Docker Deployment (Optional)
```dockerfile
# Example Dockerfile for production
FROM node:16-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 5000
CMD ["npm", "start:prod"]
```

## 🧪 Testing

### Backend Testing
```bash
cd server
npm test
```

### Frontend Testing
```bash
cd client
npm test
```

## 📝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the documentation
- Review the API endpoints

## 🔒 Security

- All passwords are hashed using bcrypt
- JWT tokens for secure authentication
- Input validation on all endpoints
- File upload restrictions
- Role-based access control
- SQL injection protection with parameterized queries

## 🎉 Acknowledgments

- Inspired by HackerOne and Bugcrowd
- Built with modern web technologies
- Designed for security professionals 