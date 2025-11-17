import jwt from 'jsonwebtoken';
import { AdminUser } from './models/admin';
import { User } from './models/user';

const JWT_SECRET = process.env.JWT_SECRET || 'grocify-admin-secret-key-production-change-this';

export function generateToken(admin: Partial<AdminUser>) {
  return jwt.sign(
    { id: admin._id, email: admin.email, role: admin.role },
    JWT_SECRET,
    { expiresIn: '24h' }
  );
}

export function verifyToken(token: string) {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    console.log('[v0] Token verified successfully');
    return decoded;
  } catch (error) {
    console.log('[v0] Token verification failed:', error);
    return null;
  }
}

export function generateUserToken(user: Partial<User>) {
  return jwt.sign(
    { id: user._id, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: '24h' }
  );
}
