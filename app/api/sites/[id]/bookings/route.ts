import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { getCurrentUser, verifySiteAccess } from '@/lib/auth';

// GET: List all bookings for a site (Protected or for client calendar)
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: siteId } = await params;
    const db = getDb();

    const bookings = db.prepare(`
      SELECT * FROM site_bookings
      WHERE site_id = ?
      ORDER BY booking_date DESC, booking_time ASC
    `).all(siteId) as any[];

    return NextResponse.json({ bookings });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// POST: Public booking journey confirmation (7-step booking engine)
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: siteId } = await params;
    const body = await request.json();

    const {
      serviceId,
      serviceTitle,
      teamMemberId,
      teamMemberName,
      clientName,
      clientEmail,
      clientPhone,
      bookingDate,
      bookingTime,
      durationMinutes = 45,
      totalPrice = 0,
      currency = 'EUR',
      notes = ''
    } = body;

    // 1. Validation
    if (!clientName || !clientEmail || !clientPhone) {
      return NextResponse.json({ error: 'Veuillez renseigner votre nom, email et numéro de téléphone' }, { status: 400 });
    }
    if (!bookingDate || !bookingTime) {
      return NextResponse.json({ error: 'Veuillez sélectionner une date et un créneau horaire' }, { status: 400 });
    }
    if (!serviceTitle) {
      return NextResponse.json({ error: 'Veuillez sélectionner une prestation' }, { status: 400 });
    }

    const db = getDb();

    // 2. Prevent double bookings for the same hairdresser or salon at the exact same slot
    let conflictQuery = `
      SELECT id FROM site_bookings
      WHERE site_id = ? 
        AND booking_date = ? 
        AND booking_time = ? 
        AND status != 'CANCELLED'
    `;
    const conflictParams: any[] = [siteId, bookingDate, bookingTime];

    if (teamMemberId && teamMemberId !== 'any') {
      conflictQuery += ` AND (team_member_id = ? OR team_member_id = 'any')`;
      conflictParams.push(teamMemberId);
    }

    const conflict = db.prepare(conflictQuery).get(...conflictParams);
    if (conflict) {
      return NextResponse.json({ 
        error: 'Ce créneau vient d’être réservé ou n’est plus disponible. Veuillez choisir un autre horaire.' 
      }, { status: 409 });
    }

    // 3. Insert confirmed booking
    const bookingId = `bk-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`;
    db.prepare(`
      INSERT INTO site_bookings (
        id, site_id, service_id, service_title, team_member_id, team_member_name,
        client_name, client_email, client_phone, booking_date, booking_time, duration_minutes,
        total_price, currency, status, notes
      ) VALUES (
        ?, ?, ?, ?, ?, ?,
        ?, ?, ?, ?, ?, ?,
        ?, ?, 'CONFIRMED', ?
      )
    `).run(
      bookingId,
      siteId,
      serviceId || null,
      serviceTitle,
      teamMemberId || 'any',
      teamMemberName || 'Premier coiffeur disponible',
      clientName.trim(),
      clientEmail.trim(),
      clientPhone.trim(),
      bookingDate,
      bookingTime,
      Number(durationMinutes) || 45,
      Number(totalPrice) || 0,
      currency,
      notes.trim()
    );

    // 4. Return success response with reference
    return NextResponse.json({
      success: true,
      booking: {
        id: bookingId,
        serviceTitle,
        teamMemberName: teamMemberName || 'Premier coiffeur disponible',
        bookingDate,
        bookingTime,
        durationMinutes,
        totalPrice,
        currency,
        clientName,
        status: 'CONFIRMED'
      },
      message: 'Votre réservation a été confirmée avec succès ! Un récapitulatif vous a été transmis.'
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// PATCH: Update booking status or notes (e.g. from Dashboard)
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: siteId } = await params;
    const user = await getCurrentUser();
    const hasAccess = await verifySiteAccess(siteId, user);

    if (!hasAccess) {
      return NextResponse.json({ error: 'Accès non autorisé' }, { status: 403 });
    }

    const body = await request.json();
    const { bookingId, status, notes } = body;

    if (!bookingId) {
      return NextResponse.json({ error: 'ID de réservation manquant' }, { status: 400 });
    }

    const db = getDb();
    db.prepare(`
      UPDATE site_bookings SET
        status = COALESCE(?, status),
        notes = COALESCE(?, notes),
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ? AND site_id = ?
    `).run(status || null, notes || null, bookingId, siteId);

    return NextResponse.json({ success: true, message: 'Réservation mise à jour' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// DELETE: Cancel/delete a booking
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: siteId } = await params;
    const user = await getCurrentUser();
    const hasAccess = await verifySiteAccess(siteId, user);

    if (!hasAccess) {
      return NextResponse.json({ error: 'Accès non autorisé' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const bookingId = searchParams.get('bookingId');

    if (!bookingId) {
      return NextResponse.json({ error: 'ID de réservation manquant' }, { status: 400 });
    }

    const db = getDb();
    db.prepare('DELETE FROM site_bookings WHERE id = ? AND site_id = ?').run(bookingId, siteId);

    return NextResponse.json({ success: true, message: 'Réservation supprimée' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
