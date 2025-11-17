import { connectToDatabase } from '@/lib/mongodb';
import bcrypt from 'bcryptjs';

export interface User {
  _id?: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
  status: 'active' | 'inactive' | 'suspended';
  role: 'user' | 'admin';
  createdAt?: Date;
  updatedAt?: Date;
}

export async function getUserByEmail(email: string) {
  try {
    const { db } = await connectToDatabase();
    const user = await db.collection('users').findOne({ email });
    console.log('[v0] User lookup for', email, ':', user ? 'found' : 'not found');
    return user as User | null;
  } catch (error) {
    console.error('[v0] Error fetching user:', error);
    throw error;
  }
}

export async function getUserById(id: string) {
  try {
    const { db } = await connectToDatabase();
    const { ObjectId } = require('mongodb');
    const user = await db.collection('users').findOne({ _id: new ObjectId(id) });
    return user as User | null;
  } catch (error) {
    console.error('[v0] Error fetching user by ID:', error);
    throw error;
  }
}

export async function verifyPassword(password: string, hashedPassword: string) {
  try {
    const match = await bcrypt.compare(password, hashedPassword);
    console.log('[v0] Password verification result:', match);
    return match;
  } catch (error) {
    console.error('[v0] Error verifying password:', error);
    throw error;
  }
}

export async function hashPassword(password: string) {
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    return hashedPassword;
  } catch (error) {
    console.error('[v0] Error hashing password:', error);
    throw error;
  }
}

export async function createUser(userData: Omit<User, '_id' | 'createdAt' | 'updatedAt'>) {
  try {
    const { db } = await connectToDatabase();
    const existingUser = await getUserByEmail(userData.email);
    if (existingUser) {
      throw new Error('User with this email already exists');
    }

    const hashedPassword = await hashPassword(userData.password);
    const result = await db.collection('users').insertOne({
      ...userData,
      password: hashedPassword,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    console.log('[v0] User created with ID:', result.insertedId);
    return { _id: result.insertedId.toString(), ...userData };
  } catch (error) {
    console.error('[v0] Error creating user:', error);
    throw error;
  }
}

export async function updateUser(id: string, updateData: Partial<User>) {
  try {
    const { db } = await connectToDatabase();
    const { ObjectId } = require('mongodb');
    
    const updatePayload: any = { ...updateData, updatedAt: new Date() };
    if (updateData.password && updateData.password.trim()) {
      updatePayload.password = await hashPassword(updateData.password);
    } else {
      delete updatePayload.password;
    }

    const result = await db.collection('users').updateOne(
      { _id: new ObjectId(id) },
      { $set: updatePayload }
    );

    return result.modifiedCount > 0;
  } catch (error) {
    console.error('[v0] Error updating user:', error);
    throw error;
  }
}

export async function deleteUser(id: string) {
  try {
    const { db } = await connectToDatabase();
    const { ObjectId } = require('mongodb');
    
    const result = await db.collection('users').deleteOne({ _id: new ObjectId(id) });
    return result.deletedCount > 0;
  } catch (error) {
    console.error('[v0] Error deleting user:', error);
    throw error;
  }
}
