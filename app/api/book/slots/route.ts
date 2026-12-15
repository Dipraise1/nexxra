import { NextResponse } from 'next/server';
import { bookableDates, SLOTS, unavailableSlots } from '@/lib/booking';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    return NextResponse.json({ dates: bookableDates(), slots: SLOTS, unavailable: await unavailableSlots() }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (err) {
    console.error('slots: failed', err);
    return NextResponse.json({ dates: bookableDates(), slots: SLOTS, unavailable: [], degraded: true }, { headers: { 'Cache-Control': 'no-store' } });
  }
}
