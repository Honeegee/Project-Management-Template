# Admin User Setup Guide

This guide explains how to set up and manage admin users in the Pililokal application, especially when public signup is disabled.

## Overview

With public signup disabled, only administrators can create new users. This document covers:
1. Creating the initial admin user
2. Managing users through the admin interface
3. Integration with development and Docker setups

## Initial Admin Creation

### Option 1: Using dev-local.bat (Recommended for Local Development)

When running `dev-local.bat`, you'll be prompted to create an admin user:

```bash
dev-local.bat
```

You'll see:
```
Do you want to create an admin user?
  - Y: Create admin user with default credentials (admin@pililokal.local / Admin123!)
  - N: Skip admin creation (use existing users or create manually)
```

If you choose `Y`, the following admin user will be created:
- **Email**: `admin@pililokal.local`
- **Password**: `Admin123!`
- **Name**: `System Administrator`
- **Role**: `ADMIN`

### Option 2: Manual Creation with Script

You can manually create an admin user using the provided scripts:

```bash
# Using npm script
npm run admin:create -- --email admin@example.com --password "SecurePass123!"

# Using Windows batch script
create-admin.bat --email admin@example.com --password "SecurePass123!"

# With custom options
npm run admin:create -- --email admin@example.com --password "SecurePass123!" --name "System Admin" --force
```

### Option 3: Docker Setup

When using Docker Compose, an admin user is automatically created with the following credentials:
- **Email**: `admin@pililokal.local`
- **Password**: `Admin123!`
- **Name**: `System Administrator`

To customize or disable admin creation in Docker, modify the environment variables in `docker-compose.yml`:

```yaml
environment:
  - CREATE_ADMIN_USER=true  # Set to false to disable
  - ADMIN_EMAIL=admin@pililokal.local
  - ADMIN_PASSWORD=Admin123!
  - ADMIN_NAME=System Administrator
```

## Admin User Management

Once logged in as an admin, you can:

### 1. Create New Users
- Navigate to `/dashboard/users`
- Click "New User" button
- Fill in user details (email, password, role, workspaces)
- Only admins can create other admin users

### 2. Manage Existing Users
- View all users in the users table
- Edit user roles and workspaces
- Activate/deactivate users
- Delete users (with safety checks)

### 3. Change Passwords
- Users can change their own passwords in `/dashboard/profile`
- Admins cannot see or change user passwords (security by design)
- Password reset functionality can be added if needed

## Security Considerations

### Default Credentials
The default admin credentials (`admin@pililokal.local` / `Admin123!`) are for development only. In production:

1. **Change the default password immediately** after first login
2. **Consider changing the email** to a secure production email
3. **Enable 2FA** if implementing additional security layers

### Password Policy
The system enforces:
- Minimum 8 characters for admin-created users
- Minimum 6 characters for self-service password changes (to be updated)
- Password hashing with bcrypt (12 rounds)

### Role-Based Access Control
- **ADMIN**: Full access to all features, can manage users
- **REGULAR**: Limited access based on assigned workspaces

## Disabling Public Signup

To complete the transition to admin-only user creation:

### 1. Disable Signup Routes
Modify or remove the sign-up page routes to prevent public registration.

### 2. Update Authentication Configuration
Ensure the application only allows user creation through admin interfaces.

### 3. Add Admin Middleware
Protect user management endpoints with admin-only middleware.

## Troubleshooting

### "User already exists" Error
If you get this error when trying to create an admin:
```bash
# Use the --force flag
npm run admin:create -- --email admin@example.com --password "NewPassword123!" --force
```

### Database Connection Issues
Ensure:
1. PostgreSQL is running (`docker compose up postgres -d`)
2. Database URL is correctly configured in `.env`
3. Prisma migrations have been applied (`npx prisma db push`)

### Script Not Found
If scripts fail to run:
```bash
# Install dependencies
npm install

# Install tsx for TypeScript execution
npm install --save-dev tsx
```

## Production Deployment

For production environments:

1. **Do not use default credentials** - create unique admin credentials
2. **Set strong passwords** - at least 12 characters with complexity
3. **Limit admin access** - only necessary personnel should have admin rights
4. **Monitor user creation** - log all admin actions for audit purposes
5. **Regularly review user accounts** - deactivate unused accounts

## Related Documentation

- [User Management](../src/features/users/README.md)
- [Authentication Setup](./clerk_setup.md)
- [Database Schema](../prisma/schema.prisma)
- [API Documentation](../src/app/api/README.md)