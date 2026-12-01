import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { getDb } from '@/lib/db';
import { getCurrentUser, verifySiteAccess } from '@/lib/auth';
import { hydrateSiteFromCloud, pushCollectionsToCloud } from '@/lib/cloud-sync';

export const dynamic = 'force-dynamic';

function timeToMins(t: string): number {
  if (!t) return 0;
  const parts = t.split(':').map(Number);
  return (parts[0] || 0) * 60 + (parts[1] || 0);
}

// GET: List all bookings for a site (Protected for dashboard, anonymized schedule for public clients)
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: siteId } = await params;
    const db = getDb();
    await hydrateSiteFromCloud(db, siteId);

    // Check if requester is authenticated owner
    const user = await getCurrentUser();
    const isOwner = user ? await verifySiteAccess(siteId, user) : false;

    const rawBookings = db.prepare(`
      SELECT * FROM site_bookings
      WHERE site_id = ? AND status != 'CANCELLED'
      ORDER BY booking_date DESC, booking_time ASC
    `).all(siteId) as any[];

    if (isOwner) {
      return NextResponse.json({ bookings: rawBookings });
    }

    // Public client: return only scheduling information to protect privacy
    const publicSchedule = rawBookings.map(b => ({
      id: b.id,
      team_member_id: b.team_member_id,
      team_member_name: b.team_member_name,
      booking_date: b.booking_date,
      booking_time: b.booking_time,
      duration_minutes: b.duration_minutes,
      status: b.status
    }));

    return NextResponse.json({ bookings: publicSchedule });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// POST: Public booking journey confirmation (with real-time team assignment & slot collision prevention)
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
    await hydrateSiteFromCloud(db, siteId);

    // 2. Query active team members for this salon
    const activeTeam = db.prepare(`
      SELECT id, name, role FROM site_team_members 
      WHERE site_id = ? AND is_active = 1
      ORDER BY sort_order ASC
    `).all(siteId) as any[];

    // 3. Query existing non-cancelled bookings on the target date
    const dayBookings = db.prepare(`
      SELECT id, team_member_id, team_member_name, booking_time, duration_minutes
      FROM site_bookings
      WHERE site_id = ? AND booking_date = ? AND status != 'CANCELLED'
    `).all(siteId, bookingDate) as any[];

    // 4. Time range calculation for requested appointment
    const newStart = timeToMins(bookingTime);
    const newDuration = Number(durationMinutes) || 45;
    const newEnd = newStart + newDuration;

    // Detect overlapping appointments
    const collidingBookings = dayBookings.filter(b => {
      const bStart = timeToMins(b.booking_time);
      const bEnd = bStart + (Number(b.duration_minutes) || 45);
      return Math.max(newStart, bStart) < Math.min(newEnd, bEnd);
    });

    let finalStaffId = teamMemberId;
    let finalStaffName = teamMemberName;

    if (teamMemberId && teamMemberId !== 'any') {
      // Specific hairdresser / colorist chosen
      const isBusy = collidingBookings.some(b => 
        b.team_member_id === teamMemberId ||
        (b.team_member_name && teamMemberName && b.team_member_name.toLowerCase().trim() === teamMemberName.toLowerCase().trim())
      );

      if (isBusy) {
        return NextResponse.json({ 
          error: `Le créneau de ${bookingTime} est déjà réservé pour ${teamMemberName || 'ce membre de l’équipe'}. Veuillez choisir un autre horaire.` 
        }, { status: 409 });
      }
    } else {
      // "Peu importe / Premier disponible"
      const busyStaffIds = new Set(collidingBookings.map(b => b.team_member_id));
      const availableMember = activeTeam.find(m => !busyStaffIds.has(m.id));

      if (!availableMember && activeTeam.length > 0 && collidingBookings.length >= activeTeam.length) {
        return NextResponse.json({ 
          error: `Tous les coiffeurs du salon sont complets le ${bookingDate} à ${bookingTime}. Veuillez choisir un autre créneau.` 
        }, { status: 409 });
      }

      if (availableMember) {
        finalStaffId = availableMember.id;
        finalStaffName = availableMember.name;
      } else {
        finalStaffId = 'any';
        finalStaffName = 'Premier coiffeur disponible';
      }
    }

    // 5. Insert confirmed booking into database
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
      finalStaffId || 'any',
      finalStaffName || 'Premier coiffeur disponible',
      clientName.trim(),
      clientEmail.trim(),
      clientPhone.trim(),
      bookingDate,
      bookingTime,
      newDuration,
      Number(totalPrice) || 0,
      currency,
      notes.trim()
    );

    await pushCollectionsToCloud(db, siteId, ['bookings']);

    // 6. Invalidate Next.js cache so the dashboard and public site immediately reflect the booking
    try {
      const site = db.prepare('SELECT subdomain_slug, custom_domain FROM site_instances WHERE id = ?').get(siteId) as any;
      if (site) {
        revalidatePath(`/sites/${site.subdomain_slug}`);
        if (site.custom_domain) revalidatePath(`/sites/${site.custom_domain}`);
        revalidatePath(`/sites/${siteId}`);
      }
      revalidatePath(`/dashboard/sites/${siteId}`);
    } catch (e) {
      console.warn('revalidatePath notice:', e);
    }

    // 7. Return success response with confirmed details
    return NextResponse.json({
      success: true,
      booking: {
        id: bookingId,
        serviceId,
        serviceTitle,
        teamMemberId: finalStaffId,
        teamMemberName: finalStaffName,
        bookingDate,
        bookingTime,
        durationMinutes: newDuration,
        totalPrice: Number(totalPrice) || 0,
        currency,
        clientName: clientName.trim(),
        clientEmail: clientEmail.trim(),
        clientPhone: clientPhone.trim(),
        status: 'CONFIRMED'
      },
      message: `Votre réservation pour ${serviceTitle} avec ${finalStaffName} le ${bookingDate} à ${bookingTime} est confirmée !`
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
    await hydrateSiteFromCloud(db, siteId);
    db.prepare(`
      UPDATE site_bookings SET
        status = COALESCE(?, status),
        notes = COALESCE(?, notes)
      WHERE id = ? AND site_id = ?
    `).run(status || null, notes || null, bookingId, siteId);

    await pushCollectionsToCloud(db, siteId, ['bookings']);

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
    await hydrateSiteFromCloud(db, siteId);
    db.prepare('DELETE FROM site_bookings WHERE id = ? AND site_id = ?').run(bookingId, siteId);
    await pushCollectionsToCloud(db, siteId, ['bookings']);

    return NextResponse.json({ success: true, message: 'Réservation supprimée' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
