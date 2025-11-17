import { NextRequest, NextResponse } from 'next/server';
import { getUserByEmail, verifyPassword } from '@/lib/models/user';
import { generateUserToken } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    console.log('[v0] User login request received');

    const body = await request.json();
    const { email, password } = body;

    console.log('[v0] Login attempt for email:', email);

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      );
    }

    const user = await getUserByEmail(email);
    if (!user) {
      console.log('[v0] User not found:', email);
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      );
    }

    if (user.status !== 'active') {
      console.log('[v0] User account is not active:', email);
      return NextResponse.json(
        { error: 'Your account is not active' },
        { status: 401 }
      );
    }

    console.log('[v0] User found, verifying password');
    const passwordMatch = await verifyPassword(password, user.password);
    if (!passwordMatch) {
      console.log('[v0] Password mismatch for:', email);
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      );
    }

    console.log('[v0] Authentication successful for:', email);
    const token = generateUserToken({
      _id: user._id?.toString(),
      email: user.email,
      role: user.role,
    });

    const response = NextResponse.json({
      success: true,
      token,
      user: { 
        email: user.email, 
        firstName: user.firstName, 
        lastName: user.lastName, 
        role: user.role 
      },
    });

    response.cookies.set('userToken', token, {
      httpOnly: false,
      secure: false,
      sameSite: 'lax',
      maxAge: 86400,
      path: '/',
    });

    console.log('[v0] Token set in cookie, returning response');
    return response;
  } catch (error) {
    console.error('[v0] Login error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { error: 'Internal server error', details: errorMessage },
      { status: 500 }
    );
  }
}
