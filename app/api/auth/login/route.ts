import { NextRequest, NextResponse } from 'next/server';
import { getAdminByEmail, verifyPassword, createDefaultAdmin } from '@/lib/models/admin';
import { generateToken } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    console.log('[v0] Login request received');

    // Ensure default admin exists
    try {
      await createDefaultAdmin();
      console.log('[v0] Default admin ensured');
    } catch (adminError) {
      console.error('[v0] Failed to create default admin:', adminError);
      return NextResponse.json(
        { error: 'Database initialization failed', details: String(adminError) },
        { status: 500 }
      );
    }

    const body = await request.json();
    const { email, password } = body;

    console.log('[v0] Login attempt for email:', email);

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      );
    }

    const admin = await getAdminByEmail(email);
    if (!admin) {
      console.log('[v0] Admin not found:', email);
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      );
    }

    if (admin.status === 'inactive') {
      console.log('[v0] Inactive admin attempted login:', email);
      return NextResponse.json(
        { error: 'Your account is inactive. Please contact administrator.' },
        { status: 401 }
      );
    }

    console.log('[v0] Admin found, verifying password');
    const passwordMatch = await verifyPassword(password, admin.password);
    if (!passwordMatch) {
      console.log('[v0] Password mismatch for:', email);
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      );
    }

    console.log('[v0] Authentication successful for:', email);
    const token = generateToken({
      _id: admin._id?.toString(),
      email: admin.email,
      role: admin.role,
    });

    const response = NextResponse.json({
      success: true,
      token,
      admin: { email: admin.email, name: admin.name, role: admin.role },
    });

    response.cookies.set('adminToken', token, {
      httpOnly: false,
      secure: false, // Allow in development
      sameSite: 'lax',
      maxAge: 86400, // 24 hours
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
