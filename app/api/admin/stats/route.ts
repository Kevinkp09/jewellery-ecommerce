import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';

export async function GET(request: NextRequest) {
  try {
    const { db } = await connectToDatabase();

    // Get total products
    const totalProducts = await db.collection('products').countDocuments();

    // Get total orders (if exists)
    const totalOrders = await db.collection('orders').countDocuments().catch(() => 0);

    // Get revenue from orders
    const revenueResult = await db.collection('orders')
      .aggregate([
        { $group: { _id: null, total: { $sum: '$total' } } }
      ])
      .toArray()
      .catch(() => []);

    const revenue = revenueResult.length > 0 ? revenueResult[0].total : 0;

    // Get total customers (if exists)
    const customers = await db.collection('users').countDocuments().catch(() => 0);

    return NextResponse.json({
      totalProducts,
      totalOrders,
      revenue,
      customers,
    });
  } catch (error) {
    console.error('[v0] Error fetching stats:', error);
    return NextResponse.json(
      { totalProducts: 0, totalOrders: 0, revenue: 0, customers: 0 }
    );
  }
}
