#!/usr/bin/env node

/**
 * Admin User Creation Script
 *
 * This script creates an initial admin user for the application.
 * Use this when setting up a new instance or when you need to create
 * an admin account manually.
 *
 * Usage:
 *   npx tsx scripts/create-admin.ts --email admin@example.com --password "SecurePass123!"
 *   OR
 *   npm run create-admin -- --email admin@example.com --password "SecurePass123!"
 */

import { PrismaClient } from '@prisma/client';
import { hash } from 'bcryptjs';
import { program } from 'commander';
import dotenv from 'dotenv';
import { readFileSync } from 'fs';
import { join } from 'path';

// Load environment variables
dotenv.config({ path: join(process.cwd(), '.env') });

const prisma = new PrismaClient();

interface CreateAdminOptions {
  email: string;
  password: string;
  name?: string;
  force?: boolean;
}

async function createAdminUser(options: CreateAdminOptions) {
  const { email, password, name = 'Administrator', force = false } = options;

  console.log('🔧 Creating admin user...');
  console.log(`📧 Email: ${email}`);
  console.log(`👤 Name: ${name}`);
  console.log(`🔐 Password: ${'*'.repeat(password.length)}`);

  // Validate email
  if (!email || !email.includes('@')) {
    console.error('❌ Error: Valid email is required');
    process.exit(1);
  }

  // Validate password
  if (!password || password.length < 8) {
    console.error('❌ Error: Password must be at least 8 characters');
    process.exit(1);
  }

  try {
    // Check if users already exist
    const userCount = await prisma.user.count();

    if (userCount > 0 && !force) {
      console.warn('⚠️  Warning: Users already exist in the database.');
      console.warn('   Use --force flag to create admin user anyway.');
      console.warn('   Or consider using the dashboard to create users.');
      process.exit(1);
    }

    // Check if user with this email already exists
    const existingUser = await prisma.user.findUnique({
      where: { email }
    });

    if (existingUser) {
      console.error(`❌ Error: User with email ${email} already exists`);
      console.error('   Use --force flag to update the existing user');
      process.exit(1);
    }

    // Hash password
    const hashedPassword = await hash(password, 12);

    // Create admin user
    const adminUser = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        role: 'ADMIN',
        workspaces: ['LVS', 'PILILOKAL'],
        active: true
      }
    });

    console.log('✅ Admin user created successfully!');
    console.log(`🆔 User ID: ${adminUser.id}`);
    console.log(`🎭 Role: ${adminUser.role}`);
    console.log(`📅 Created: ${adminUser.createdAt.toISOString()}`);
    console.log('\n📋 Next steps:');
    console.log('   1. Sign in at /auth/sign-in');
    console.log(
      '   2. Navigate to /dashboard/users to create additional users'
    );
    console.log('   3. Consider disabling public signup in auth configuration');

    return adminUser;
  } catch (error) {
    console.error('❌ Error creating admin user:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

// Parse command line arguments
program
  .name('create-admin')
  .description('Create an initial admin user for the application')
  .requiredOption('-e, --email <email>', 'Admin email address')
  .requiredOption('-p, --password <password>', 'Admin password (min 8 chars)')
  .option('-n, --name <name>', 'Admin display name', 'Administrator')
  .option('-f, --force', 'Force creation even if users exist', false)
  .option('--env <path>', 'Path to .env file', '.env')
  .version('1.0.0');

program.parse();

const options = program.opts();

// Load custom env file if specified
if (options.env && options.env !== '.env') {
  dotenv.config({ path: options.env });
}

createAdminUser({
  email: options.email,
  password: options.password,
  name: options.name,
  force: options.force
});
