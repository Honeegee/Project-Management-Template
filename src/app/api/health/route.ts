import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: 'pililokal-mvp',
    environment: process.env.NODE_ENV || 'development',
  });
}