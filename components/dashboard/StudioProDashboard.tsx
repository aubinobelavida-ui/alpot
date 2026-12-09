'use client';

import React, { useState, useMemo, useEffect, useRef } from 'react';
import Link from 'next/link';
import {
  LayoutDashboard,
  Calendar,
  CalendarDays,
  CreditCard,
  Users,
  Scissors,
  Sparkles,
  Image as ImageIcon,
  Palette,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Printer,
  Bell,
  Plus,
  Search,
  ExternalLink,
  MoreHorizontal,
  Check,
  CheckCircle2,
  Clock,
  X,
  Trash2,
  Pencil,
  Upload,
  UserCheck,
  UserX,
  Globe,
  Mail,
  ShieldAlert,
  Headphones,
  FileDown,
  Menu,
  SlidersHorizontal,
  TrendingUp,
  Layers,
  Tag,
  Wrench
} from 'lucide-react';

export type StudioNavSection =
  | 'dashboard'
  | 'calendar'
  | 'bookings'
  | 'payments'
  | 'customers'
  | 'services'
  | 'team'
  | 'gallery';

export interface PrefilledBookingOpts {
  date?: string;
  time?: string;
  stylist?: string;
  clientName?: string;
  clientEmail?: string;
  clientPhone?: string;
  service?: string;
}

interface StudioProDashboardProps {
  siteId: string;
  site: any;
  brandName: string;
  subtitle: string;
  logoUrl: string;
  currentUser: any;
  bookings: any[];
  services: any[];
  teamMembers: any[];
  galleryItems: any[];
  activeBookings: any[];
  totalRevenue: number;
  onSwitchLayout: (layout: 'classic' | 'studio') => void;
  onOpenBookingDrawer: (opts?: PrefilledBookingOpts) => void;
  onUpdateBookingStatus: (
    bookingId: string,
    status: 'CONFIRMED' | 'PENDING' | 'COMPLETED' | 'CANCELLED'
  ) => void;
  onDeleteBooking: (bookingId: string) => void;
  onOpenAddServiceModal: () => void;
  onOpenEditService: (srv: any) => void;
  onDeleteService: (serviceId: string) => void;
  onOpenEditPricesModal: () => void;
  onOpenAddMemberModal: () => void;
  onOpenEditMember: (member: any) => void;
  onToggleMemberActive: (memberId: string) => void;
  onDeleteMember: (memberId: string) => void;
  onOpenGalleryModal: () => void;
  onOpenEditGalleryItem: (item: any, index: number) => void;
  onDeleteGalleryItem: (index: number) => void;
  onMoveGalleryItem: (index: number, dir: 'up' | 'down') => void;
  onUploadGalleryPhoto: (e: React.ChangeEvent<HTMLInputElement>) => void;
  uploadingGallery: boolean;
  onOpenSettingsModal: () => void;
  onOpenThemeModal: () => void;
  onOpenDomainModal: () => void;
  onOpenTransactionalModal: () => void;
  onOpenRgpdModal: () => void;
  onOpenAssistanceModal: () => void;
  onOpenCameraModal: () => void;
  onLogout: () => void;
  triggerToast: (msg: string) => void;
}

const STAFF_PALETTE = [
  { hex: '#ff5722', bg: '#fff3ee', border: '#ffab91', text: '#c43e00', badge: 'bg-orange-100 text-orange-700' },
  { hex: '#00b894', bg: '#ecfdf8', border: '#6ee7b7', text: '#047857', badge: 'bg-emerald-100 text-emerald-700' },
  { hex: '#2563eb', bg: '#eff6ff', border: '#93c5fd', text: '#1d4ed8', badge: 'bg-blue-100 text-blue-700' },
  { hex: '#f59e0b', bg: '#fffbeb', border: '#fcd34d', text: '#b45309', badge: 'bg-amber-100 text-amber-800' },
  { hex: '#8b5cf6', bg: '#f5f3ff', border: '#c4b5fd', text: '#6d28d9', badge: 'bg-violet-100 text-violet-700' },
  { hex: '#ec4899', bg: '#fdf2f8', border: '#f9a8d4', text: '#be185d', badge: 'bg-pink-100 text-pink-700' }
];

const HOURS_LIST = [
  '08:00',
  '09:00',
  '10:00',
  '11:00',
  '12:00',
  '13:00',
  '14:00',
  '15:00',
  '16:00',
  '17:00',
  '18:00',
  '19:00'
];

const MONTHS_FR = [
  'Janvier',
  'Février',
  'Mars',
  'Avril',
  'Mai',
  'Juin',
  'Juillet',
  'Août',
  'Septembre',
  'Octobre',
  'Novembre',
  'Décembre'
];
const MONTHS_SHORT_FR = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'];
const DAYS_SHORT_FR = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];

function toIsoDate(dateObj: Date): string {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function addDaysIso(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  dt.setDate(dt.getDate() + days);
  return toIsoDate(dt);
}

function formatFrenchLongDate(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  const dt = new Date(y, m - 1, d);
  return `${DAYS_SHORT_FR[dt.getDay()]} ${d} ${MONTHS_FR[m - 1]} ${y}`;
}

function buildSmoothSvgPath(points: { x: number; y: number }[]): string {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const cx = ((p0.x + p1.x) / 2).toFixed(1);
    d += ` C ${cx} ${p0.y.toFixed(1)}, ${cx} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  }
  return d;
}

function getStatusBadge(status?: string) {
  switch ((status || 'CONFIRMED').toUpperCase()) {
    case 'COMPLETED':
      return { label: 'Terminé', cls: 'bg-blue-50 text-blue-700 border-blue-200' };
    case 'PENDING':
      return { label: 'En attente', cls: 'bg-amber-50 text-amber-700 border-amber-200' };
    case 'CANCELLED':
      return { label: 'Annulé', cls: 'bg-rose-50 text-rose-600 border-rose-200' };
    default:
      return { label: 'Confirmé', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
  }
}

export default function StudioProDashboard({
  siteId,
  site,
  brandName,
  subtitle,
  logoUrl,
  currentUser,
  bookings,
  services,
  teamMembers,
  galleryItems,
  activeBookings,
  totalRevenue,
  onSwitchLayout,
  onOpenBookingDrawer,
  onUpdateBookingStatus,
  onDeleteBooking,
  onOpenAddServiceModal,
  onOpenEditService,
  onDeleteService,
  onOpenEditPricesModal,
  onOpenAddMemberModal,
  onOpenEditMember,
  onToggleMemberActive,
  onDeleteMember,
  onOpenGalleryModal,
  onOpenEditGalleryItem,
  onDeleteGalleryItem,
  onMoveGalleryItem,
  onUploadGalleryPhoto,
  uploadingGallery,
  onOpenSettingsModal,
  onOpenThemeModal,
  onOpenDomainModal,
  onOpenTransactionalModal,
  onOpenRgpdModal,
  onOpenAssistanceModal,
  onOpenCameraModal,
  onLogout,
  triggerToast
}: StudioProDashboardProps) {
  const isPlumber = site?.template_id === 'tpl-aqua-pro-plombier';
  const ServiceIcon = isPlumber ? Wrench : Scissors;
  const brandAccent = isPlumber ? '#008bd2' : '#ff5722';
  const ctaBg = isPlumber ? '#f29100' : '#ff5722';
  const softAccentBg = isPlumber ? '#eef6fc' : '#fff1ec';
  const secondaryCtaBg = isPlumber ? '#052c52' : '#27272a';
  const defaultSlug = isPlumber ? 'aqua-pro-plomberie' : 'benie-coiffure';

  const todayIso = useMemo(() => toIsoDate(new Date()), []);
  const [activeNav, setActiveNav] = useState<StudioNavSection>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Selected calendar date + staff filter + period selector
  const [selectedDate, setSelectedDate] = useState<string>(todayIso);
  const hasAutoSyncedDate = useRef(false);
  const [selectedStaffFilter, setSelectedStaffFilter] = useState<string>('ALL');
  const [periodFilter, setPeriodFilter] = useState<'all' | 'month' | 'week' | 'today'>('all');
  const [statTab, setStatTab] = useState<'appointments' | 'services' | 'revenue'>('appointments');
  const [overviewTab, setOverviewTab] = useState<'schedule' | 'stats' | 'revenue'>('schedule');
  const [activeMonthIdx, setActiveMonthIdx] = useState<number>(4);
  const [hoveredRevMonthIdx, setHoveredRevMonthIdx] = useState<number | null>(null);
  const [showDateJumpInput, setShowDateJumpInput] = useState(false);

  // Interactive appointment detail/action menu
  const [selectedBookingMenuId, setSelectedBookingMenuId] = useState<string | null>(null);
  const [inspectedBooking, setInspectedBooking] = useState<any | null>(null);

  // Sub-view filters & search
  const [bookingSearch, setBookingSearch] = useState('');
  const [bookingStatusFilter, setBookingStatusFilter] = useState<'ALL' | 'CONFIRMED' | 'PENDING' | 'COMPLETED' | 'CANCELLED'>('ALL');
  const [customerSearch, setCustomerSearch] = useState('');
  const [serviceSearch, setServiceSearch] = useState('');
  const [serviceCategoryFilter, setServiceCategoryFilter] = useState('all');
  const [teamSearch, setTeamSearch] = useState('');
  const [gallerySearch, setGallerySearch] = useState('');

  // Auto-align selectedDate once bookings arrive so user immediately sees populated schedule if today has none
  useEffect(() => {
    if (hasAutoSyncedDate.current || bookings.length === 0) return;
    hasAutoSyncedDate.current = true;
    const hasToday = bookings.some((b) => b.booking_date === todayIso && b.status !== 'CANCELLED');
    if (hasToday) {
      setSelectedDate(todayIso);
      return;
    }
    const sortedDates = Array.from(
      new Set(
        bookings
          .filter((b) => b.booking_date && b.status !== 'CANCELLED')
          .map((b) => b.booking_date as string)
      )
    ).sort();
    const nextUpcoming = sortedDates.find((d) => d >= todayIso);
    if (nextUpcoming) {
      setSelectedDate(nextUpcoming);
    } else if (sortedDates.length > 0) {
      setSelectedDate(sortedDates[sortedDates.length - 1]);
    }
  }, [bookings, todayIso]);

  // Staff list with consistent colors
  const staffWithColors = useMemo(() => {
    const base =
      teamMembers.length > 0
        ? teamMembers
        : [{
            id: 'default-staff',
            name: isPlumber ? 'Équipe Technique' : 'Équipe Salon',
            role: isPlumber ? 'Plomberie & Chauffage' : 'Coiffure',
            is_active: 1
          }];
    return base.map((m, idx) => ({
      ...m,
      color: STAFF_PALETTE[idx % STAFF_PALETTE.length]
    }));
  }, [teamMembers, isPlumber]);

  const getStaffColor = (memberName?: string, memberId?: string) => {
    const idx = staffWithColors.findIndex(
      (s) =>
        (memberId && s.id === memberId) ||
        (memberName && s.name?.toLowerCase() === memberName.toLowerCase())
    );
    return STAFF_PALETTE[(idx >= 0 ? idx : 0) % STAFF_PALETTE.length];
  };

  // Dynamic period-filtered bookings for KPIs
  const periodBookings = useMemo(() => {
    const active = bookings.filter((b) => b.status !== 'CANCELLED');
    if (periodFilter === 'all') return active;
    if (periodFilter === 'today') {
      return active.filter((b) => b.booking_date === selectedDate);
    }
    if (periodFilter === 'week') {
      const start = addDaysIso(selectedDate, -3);
      const end = addDaysIso(selectedDate, 3);
      return active.filter((b) => b.booking_date >= start && b.booking_date <= end);
    }
    // 'month'
    const monthPrefix = selectedDate.slice(0, 7);
    const inMonth = active.filter((b) => (b.booking_date || '').startsWith(monthPrefix));
    return inMonth;
  }, [bookings, periodFilter, selectedDate]);

  // Unique dynamic clients derived from ALL bookings (for Clients view) and period bookings (for KPI)
  const computeUniqueClients = (list: any[]) => {
    const map = new Map<string, any>();
    list.forEach((b) => {
      const key =
        (b.client_email && b.client_email !== 'client@contact.fr'
          ? b.client_email.toLowerCase().trim()
          : '') ||
        (b.client_phone ? b.client_phone.replace(/\s+/g, '') : '') ||
        (b.client_name || 'Client').toLowerCase().trim();
      const existing = map.get(key);
      const price = b.status !== 'CANCELLED' ? Number(b.total_price || b.price || 45) : 0;
      if (!existing) {
        map.set(key, {
          key,
          name: b.client_name || 'Client',
          email: b.client_email || '',
          phone: b.client_phone || '',
          visits: b.status !== 'CANCELLED' ? 1 : 0,
          totalSpent: price,
          lastDate: b.booking_date || '',
          lastService: b.service_title || '',
          preferredStylist: b.team_member_name || ''
        });
      } else {
        if (b.status !== 'CANCELLED') {
          existing.visits += 1;
          existing.totalSpent += price;
        }
        if ((b.booking_date || '') > existing.lastDate) {
          existing.lastDate = b.booking_date || '';
          existing.lastService = b.service_title || existing.lastService;
          existing.preferredStylist = b.team_member_name || existing.preferredStylist;
        }
      }
    });
    return Array.from(map.values()).sort((a, b) => b.totalSpent - a.totalSpent);
  };

  const allCustomers = useMemo(() => computeUniqueClients(bookings), [bookings]);
  const periodClientsCount = useMemo(
    () => computeUniqueClients(periodBookings).length,
    [periodBookings]
  );

  const periodRevenue = useMemo(
    () =>
      periodBookings.reduce(
        (sum, b) => sum + (Number(b.total_price) || Number(b.price) || 45),
        0
      ),
    [periodBookings]
  );

  // Average service price
  const avgServicePrice = useMemo(() => {
    if (services.length === 0) return 0;
    const sum = services.reduce((acc, s) => acc + Number(s.price_starting_at || s.price || 0), 0);
    const avg = Math.round(sum / services.length);
    return avg;
  }, [services]);

  // 7-day Week Strip centered cleanly on selectedDate's calendar week (Dim..Sam)
  const weekStripDays = useMemo(() => {
    const [y, m, d] = selectedDate.split('-').map(Number);
    const dt = new Date(y || 2026, (m || 1) - 1, d || 1);
    const dayOfWeek = dt.getDay(); // 0 = Sun
    const sunday = new Date(dt);
    sunday.setDate(dt.getDate() - dayOfWeek);

    return Array.from({ length: 7 }, (_, i) => {
      const cur = new Date(sunday);
      cur.setDate(sunday.getDate() + i);
      const iso = toIsoDate(cur);
      const count = bookings.filter(
        (b) => b.booking_date === iso && b.status !== 'CANCELLED'
      ).length;
      return {
        iso,
        dayShort: DAYS_SHORT_FR[cur.getDay()],
        dayNum: cur.getDate(),
        count
      };
    });
  }, [selectedDate, bookings]);

  // Week bookings for Schedule Matrix (filtered by weekStripDays & optional staff filter)
  const weekScheduleBookings = useMemo(() => {
    const weekDateSet = new Set(weekStripDays.map((d) => d.iso));
    return bookings
      .filter((b) => {
        if (!b.booking_date || !weekDateSet.has(b.booking_date) || b.status === 'CANCELLED') {
          return false;
        }
        if (selectedStaffFilter !== 'ALL') {
          const staffObj = staffWithColors.find((s) => s.id === selectedStaffFilter);
          return (
            b.team_member_id === selectedStaffFilter ||
            (staffObj && b.team_member_name?.toLowerCase() === staffObj.name?.toLowerCase())
          );
        }
        return true;
      })
      .sort((a, b) => {
        const dCmp = (a.booking_date || '').localeCompare(b.booking_date || '');
        if (dCmp !== 0) return dCmp;
        return (a.booking_time || '').localeCompare(b.booking_time || '');
      });
  }, [bookings, weekStripDays, selectedStaffFilter, staffWithColors]);

  // Right-rail Appointments for selectedDate + upcoming fallback
  const rightRailAppointments = useMemo(() => {
    const matchesStaff = (b: any) => {
      if (selectedStaffFilter === 'ALL') return true;
      const staffObj = staffWithColors.find((s) => s.id === selectedStaffFilter);
      return (
        b.team_member_id === selectedStaffFilter ||
        (staffObj && b.team_member_name?.toLowerCase() === staffObj.name?.toLowerCase())
      );
    };

    const exactDay = bookings
      .filter((b) => b.booking_date === selectedDate && matchesStaff(b))
      .sort((a, b) => (a.booking_time || '').localeCompare(b.booking_time || ''));

    const nextOnes = bookings
      .filter(
        (b) =>
          b.booking_date > selectedDate &&
          b.status !== 'CANCELLED' &&
          matchesStaff(b)
      )
      .sort((a, b) =>
        `${a.booking_date} ${a.booking_time}`.localeCompare(
          `${b.booking_date} ${b.booking_time}`
        )
      )
      .slice(0, 6);

    return { exactDay, nextOnes };
  }, [bookings, selectedDate, selectedStaffFilter, staffWithColors]);

  // Nearest date with a booking (for quick jump hint)
  const nearestBookingDate = useMemo(() => {
    const activeDates = Array.from(
      new Set(
        bookings
          .filter((b) => b.booking_date && b.status !== 'CANCELLED')
          .map((b) => b.booking_date as string)
      )
    ).sort();
    if (activeDates.length === 0) return null;
    return activeDates.find((d) => d > selectedDate) || activeDates[0];
  }, [bookings, selectedDate]);

  // 6-Month trailing Analytics Buckets (100% computed from real bookings & services)
  const monthlyAnalytics = useMemo(() => {
    // Anchor at the latest month between selectedDate and latest booking date
    const bookingMonths = bookings
      .filter((b) => b.booking_date)
      .map((b) => b.booking_date.slice(0, 7))
      .sort();
    const anchorYm =
      bookingMonths.length > 0 && bookingMonths[bookingMonths.length - 1] > selectedDate.slice(0, 7)
        ? bookingMonths[bookingMonths.length - 1]
        : selectedDate.slice(0, 7);
    const [ay, am] = anchorYm.split('-').map(Number);

    const buckets: Array<{
      ym: string;
      label: string;
      appointments: number;
      servicesCount: number;
      revenue: number;
      confirmedRev: number;
      otherRev: number;
    }> = [];

    for (let offset = 5; offset >= 0; offset--) {
      const dt = new Date(ay || 2026, (am || 12) - 1 - offset, 1);
      const ym = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
      const label = MONTHS_SHORT_FR[dt.getMonth()];
      const monthRows = bookings.filter((b) => (b.booking_date || '').startsWith(ym));
      const activeRows = monthRows.filter((b) => b.status !== 'CANCELLED');
      const confirmedRows = monthRows.filter(
        (b) => b.status === 'CONFIRMED' || b.status === 'COMPLETED'
      );
      const otherRows = monthRows.filter(
        (b) => b.status === 'PENDING' || b.status === 'CANCELLED'
      );

      const revenue = activeRows.reduce(
        (sum, b) => sum + (Number(b.total_price) || Number(b.price) || 45),
        0
      );
      const confirmedRev = confirmedRows.reduce(
        (sum, b) => sum + (Number(b.total_price) || Number(b.price) || 45),
        0
      );
      const otherRev = otherRows.reduce(
        (sum, b) => sum + (Number(b.total_price) || Number(b.price) || 45),
        0
      );

      const distinctServices = new Set(
        activeRows.map((b) => b.service_title).filter(Boolean)
      ).size;

      buckets.push({
        ym,
        label,
        appointments: activeRows.length,
        servicesCount: distinctServices || (activeRows.length > 0 ? 1 : 0),
        revenue,
        confirmedRev,
        otherRev
      });
    }
    return buckets;
  }, [bookings, selectedDate]);

  // Keep activeMonthIdx pointed at the busiest month on first load if current active is 0
  useEffect(() => {
    if (monthlyAnalytics.length === 0) return;
    let bestIdx = monthlyAnalytics.length - 1;
    let maxVal = -1;
    monthlyAnalytics.forEach((b, idx) => {
      if (b.appointments >= maxVal) {
        maxVal = b.appointments;
        bestIdx = idx;
      }
    });
    setActiveMonthIdx(bestIdx);
  }, [monthlyAnalytics.map((m) => m.appointments).join(',')]);

  // Line Chart coordinates (viewBox 420 x 145)
  const lineChartData = useMemo(() => {
    const values = monthlyAnalytics.map((m) =>
      statTab === 'revenue'
        ? m.revenue
        : statTab === 'services'
          ? m.servicesCount
          : m.appointments
    );
    const maxVal = Math.max(...values, 1);
    const width = 420;
    const height = 145;
    const padX = 28;
    const topY = 38;
    const bottomY = 114;

    const points = values.map((v, i) => {
      const x = padX + (i * (width - padX * 2)) / Math.max(1, values.length - 1);
      const ratio = v / maxVal;
      const y = bottomY - ratio * (bottomY - topY);
      return { x, y, value: v, label: monthlyAnalytics[i]?.label || '' };
    });

    const linePath = buildSmoothSvgPath(points);
    const areaPath =
      points.length > 1
        ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${bottomY} L ${points[0].x.toFixed(1)} ${bottomY} Z`
        : '';

    return { points, linePath, areaPath, width, height, bottomY };
  }, [monthlyAnalytics, statTab]);

  // CSV export for Payments
  const handleExportPaymentsCsv = () => {
    const headers = ['Date', 'Heure', 'Client', isPlumber ? 'Service' : 'Prestation', isPlumber ? 'Technicien' : 'Coiffeur', 'Montant (EUR)', 'Statut'];
    const rows = bookings.map((b) => [
      b.booking_date || '',
      b.booking_time || '',
      `"${(b.client_name || '').replace(/"/g, '""')}"`,
      `"${(b.service_title || '').replace(/"/g, '""')}"`,
      `"${(b.team_member_name || '').replace(/"/g, '""')}"`,
      Number(b.total_price || b.price || 45),
      b.status || 'CONFIRMED'
    ]);
    const csv = [headers.join(';'), ...rows.map((r) => r.join(';'))].join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${isPlumber ? 'facturation' : 'revenus'}-${site?.subdomain_slug || (isPlumber ? 'aquapro' : 'salon')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    triggerToast('Export CSV téléchargé !');
  };

  // Filtered bookings for Rendez-vous subview
  const filteredBookingsList = useMemo(() => {
    return bookings.filter((b) => {
      const matchStatus = bookingStatusFilter === 'ALL' || b.status === bookingStatusFilter;
      const q = bookingSearch.toLowerCase().trim();
      const matchSearch =
        !q ||
        (b.client_name || '').toLowerCase().includes(q) ||
        (b.service_title || '').toLowerCase().includes(q) ||
        (b.team_member_name || '').toLowerCase().includes(q);
      return matchStatus && matchSearch;
    });
  }, [bookings, bookingStatusFilter, bookingSearch]);

  // Filtered services for Prestations subview
  const serviceCategories = useMemo(
    () => ['all', ...Array.from(new Set(services.map((s) => s.category_name).filter(Boolean)))],
    [services]
  );

  const filteredServicesList = useMemo(() => {
    return services.filter((s) => {
      const matchCat =
        serviceCategoryFilter === 'all' ||
        (s.category_name || '').toLowerCase() === serviceCategoryFilter.toLowerCase();
      const q = serviceSearch.toLowerCase().trim();
      const matchSearch =
        !q ||
        (s.title || '').toLowerCase().includes(q) ||
        (s.description || '').toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [services, serviceCategoryFilter, serviceSearch]);

  // Revenue breakdown for Payments subview
  const paymentMetrics = useMemo(() => {
    const confirmedOrDone = bookings.filter(
      (b) => b.status === 'CONFIRMED' || b.status === 'COMPLETED'
    );
    const pending = bookings.filter((b) => b.status === 'PENDING');
    const cancelled = bookings.filter((b) => b.status === 'CANCELLED');

    const confirmedSum = confirmedOrDone.reduce(
      (s, b) => s + (Number(b.total_price) || Number(b.price) || 45),
      0
    );
    const pendingSum = pending.reduce(
      (s, b) => s + (Number(b.total_price) || Number(b.price) || 45),
      0
    );
    const cancelledSum = cancelled.reduce(
      (s, b) => s + (Number(b.total_price) || Number(b.price) || 45),
      0
    );
    const avgBasket =
      activeBookings.length > 0 ? Math.round(totalRevenue / activeBookings.length) : 0;

    // Top services by revenue
    const byService = new Map<string, { title: string; count: number; total: number }>();
    activeBookings.forEach((b) => {
      const title = b.service_title || 'Prestation';
      const cur = byService.get(title) || { title, count: 0, total: 0 };
      cur.count += 1;
      cur.total += Number(b.total_price) || Number(b.price) || 45;
      byService.set(title, cur);
    });

    return {
      confirmedSum,
      pendingSum,
      cancelledSum,
      avgBasket,
      topServices: Array.from(byService.values()).sort((a, b) => b.total - a.total)
    };
  }, [bookings, activeBookings, totalRevenue]);

  const ownerName = currentUser?.fullName || brandName || 'Propriétaire';
  const [selYear, selMonth] = selectedDate.split('-').map(Number);
  const selectedMonthLabel = `${MONTHS_FR[(selMonth || 1) - 1]} ${selYear || 2026}`;

  // Reusable Schedule Matrix (Horizontal Hours × Vertical Days — used in Overview tab & Calendar view)
  const renderDayScheduleMatrix = (expanded = false, embedded = false) => {
    const hoursToRender = expanded ? [...HOURS_LIST, '20:00'] : HOURS_LIST;
    const activeStaffObj =
      selectedStaffFilter !== 'ALL'
        ? staffWithColors.find((s) => s.id === selectedStaffFilter)
        : undefined;
    const weekStartIso = weekStripDays[0]?.iso || selectedDate;
    const weekEndIso = weekStripDays[weekStripDays.length - 1]?.iso || selectedDate;

    return (
      <div
        className={
          embedded
            ? 'flex flex-col'
            : 'bg-white rounded-2xl border border-slate-100 shadow-xs p-4 sm:p-5 flex flex-col'
        }
      >
        {/* Schedule Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <h3 className="text-sm sm:text-base font-bold text-slate-900">
              {expanded ? 'Planning de la semaine' : 'Planning du jour'}
            </h3>
            <p className="text-[11px] text-slate-400">
              {formatFrenchLongDate(weekStartIso)} – {formatFrenchLongDate(weekEndIso)} ·{' '}
              {isPlumber
                ? 'Interventions & dépannages par créneau horaire'
                : 'Cliquez sur un créneau libre pour réserver'}
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedDate(addDaysIso(selectedDate, -7))}
              className="w-7 h-7 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 flex items-center justify-center text-slate-600 cursor-pointer"
              title="Semaine précédente"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setSelectedDate(todayIso)}
              className="px-2.5 h-7 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-[11px] font-semibold text-slate-600 cursor-pointer"
              title="Revenir à aujourd’hui"
            >
              Aujourd’hui
            </button>
            <button
              type="button"
              onClick={() => setSelectedDate(addDaysIso(selectedDate, 7))}
              className="w-7 h-7 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 flex items-center justify-center text-slate-600 cursor-pointer"
              title="Semaine suivante"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
            {!expanded && (
              <button
                type="button"
                onClick={() => setActiveNav('calendar')}
                className="ml-1 px-2.5 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 text-[11px] font-semibold text-slate-700 cursor-pointer"
              >
                Plein écran
              </button>
            )}
          </div>
        </div>

        {/* Staff Color Legend & Quick Filter */}
        <div className="flex flex-wrap items-center gap-2 pb-3 mb-3 border-b border-slate-100 text-[11px]">
          <button
            type="button"
            onClick={() => setSelectedStaffFilter('ALL')}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-semibold transition-all cursor-pointer ${
              selectedStaffFilter === 'ALL'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <span>Disponibilité</span>
          </button>
          {staffWithColors.map((staff) => {
            const isSel = selectedStaffFilter === staff.id;
            return (
              <button
                key={staff.id}
                type="button"
                onClick={() => setSelectedStaffFilter(isSel ? 'ALL' : staff.id)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-semibold transition-all cursor-pointer border ${
                  isSel
                    ? 'bg-white shadow-xs border-slate-300 text-slate-900'
                    : 'bg-transparent border-transparent text-slate-600 hover:bg-slate-50'
                }`}
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: staff.color.hex }}
                />
                <span className="truncate max-w-[95px]">
                  {staff.name?.split(' ')[0] || staff.name}
                </span>
              </button>
            );
          })}
        </div>

        {/* Empty-week quick jump hint (non-blocking) */}
        {weekScheduleBookings.length === 0 && nearestBookingDate && (
          <div
            className={`mb-3 px-3 py-2 rounded-xl border flex flex-wrap items-center justify-between gap-2 text-[11px] ${
              isPlumber ? 'bg-sky-50/80 border-sky-200/80' : 'bg-amber-50/80 border-amber-200/80'
            }`}
          >
            <span className={`font-medium ${isPlumber ? 'text-sky-900' : 'text-amber-900'}`}>
              {isPlumber
                ? `Aucune intervention programmée pour la semaine du ${formatFrenchLongDate(weekStartIso)}.`
                : `Aucun rendez-vous programmé pour la semaine du ${formatFrenchLongDate(weekStartIso)}.`}
            </span>
            <button
              type="button"
              onClick={() => setSelectedDate(nearestBookingDate)}
              className="px-2.5 py-1 rounded-lg text-white font-bold text-[10px] cursor-pointer shadow-2xs hover:brightness-95"
              style={{ backgroundColor: ctaBg }}
            >
              Voir le {formatFrenchLongDate(nearestBookingDate)} →
            </button>
          </div>
        )}

        {/* Horizontal Hours × Vertical Days Schedule Grid */}
        <div className="overflow-x-auto rounded-xl border border-slate-100">
          <div style={{ minWidth: `${112 + hoursToRender.length * 94}px` }}>
            {/* Top Hour Columns Header */}
            <div
              className="grid items-stretch border-b border-slate-100 bg-slate-50/70"
              style={{
                gridTemplateColumns: `112px repeat(${hoursToRender.length}, minmax(94px, 1fr))`
              }}
            >
              <div className="sticky left-0 z-20 bg-slate-50/95 backdrop-blur-xs border-r border-slate-100 px-3 py-2.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center">
                Jour / Heure
              </div>
              {hoursToRender.map((hourStr) => (
                <div
                  key={hourStr}
                  className="border-l border-slate-100 py-2.5 px-2 text-center text-[11px] font-bold text-slate-600 tabular-nums"
                >
                  {hourStr}
                </div>
              ))}
            </div>

            {/* Vertical Day Rows */}
            <div className="divide-y divide-slate-100">
              {weekStripDays.map((day) => {
                const isSelectedDay = day.iso === selectedDate;
                const isToday = day.iso === todayIso;
                const dayFilteredBookings = weekScheduleBookings.filter(
                  (b) => b.booking_date === day.iso
                );

                return (
                  <div
                    key={day.iso}
                    className="grid items-stretch min-h-[62px]"
                    style={{
                      gridTemplateColumns: `112px repeat(${hoursToRender.length}, minmax(94px, 1fr))`
                    }}
                  >
                    {/* Sticky Day Label Cell */}
                    <button
                      type="button"
                      onClick={() => setSelectedDate(day.iso)}
                      className={`sticky left-0 z-10 border-r border-slate-100 px-3 py-2 text-left flex flex-col justify-center gap-0.5 cursor-pointer transition-colors ${
                        isSelectedDay ? '' : 'bg-white hover:bg-slate-50'
                      }`}
                      style={
                        isSelectedDay
                          ? {
                              backgroundColor: softAccentBg,
                              borderLeftWidth: '3px',
                              borderLeftColor: brandAccent
                            }
                          : undefined
                      }
                      title={`Sélectionner le ${formatFrenchLongDate(day.iso)}`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span
                          className={`text-xs font-bold ${
                            isSelectedDay ? 'text-slate-900' : 'text-slate-700'
                          }`}
                        >
                          {day.dayShort} {day.dayNum}
                        </span>
                        {isToday && (
                          <span
                            className="text-[9px] font-bold px-1.5 py-0.5 rounded-full text-white leading-none"
                            style={{ backgroundColor: brandAccent }}
                          >
                            Auj.
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] font-semibold text-slate-400">
                        {dayFilteredBookings.length > 0
                          ? `${dayFilteredBookings.length} ${isPlumber ? 'int.' : 'RDV'}`
                          : 'Libre'}
                      </span>
                    </button>

                    {/* Horizontal Hour Slot Cells */}
                    {hoursToRender.map((hourStr) => {
                      const colHour = hourStr.slice(0, 2);
                      const slotBookings = dayFilteredBookings.filter(
                        (b) => (b.booking_time || '09:00').slice(0, 2) === colHour
                      );

                      return (
                        <div
                          key={`${day.iso}-${hourStr}`}
                          onClick={() => {
                            if (slotBookings.length === 0) {
                              onOpenBookingDrawer({
                                date: day.iso,
                                time: hourStr,
                                stylist: activeStaffObj?.name
                              });
                            }
                          }}
                          className={`p-1.5 border-l border-slate-100 transition-colors ${
                            slotBookings.length === 0
                              ? isPlumber
                                ? 'hover:bg-sky-50/60 cursor-pointer group'
                                : 'hover:bg-orange-50/40 cursor-pointer group'
                              : isSelectedDay
                                ? 'bg-slate-50/35'
                                : ''
                          }`}
                          title={
                            slotBookings.length === 0
                              ? `${isPlumber ? 'Planifier une intervention' : 'Ajouter un RDV'} le ${formatFrenchLongDate(day.iso)} à ${hourStr}`
                              : undefined
                          }
                        >
                          {slotBookings.length === 0 ? (
                            <div className="h-full min-h-[44px] rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                              <span
                                className="text-[10px] font-semibold flex items-center gap-0.5"
                                style={{ color: brandAccent }}
                              >
                                <Plus className="w-3 h-3" /> {isPlumber ? 'Planifier' : 'Réserver'}
                              </span>
                            </div>
                          ) : (
                            <div className="space-y-1">
                              {slotBookings.map((b) => {
                                const bCol = getStaffColor(b.team_member_name, b.team_member_id);
                                return (
                                  <button
                                    key={b.id}
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setInspectedBooking(b);
                                    }}
                                    className="w-full text-left px-2 py-1.5 rounded-lg border transition-all hover:shadow-sm cursor-pointer"
                                    style={{
                                      backgroundColor: bCol.bg,
                                      borderColor: bCol.border,
                                      borderLeftWidth: '3px',
                                      borderLeftColor: bCol.hex
                                    }}
                                  >
                                    <div
                                      className="text-[11px] font-bold leading-tight truncate"
                                      style={{ color: bCol.text }}
                                    >
                                      {b.service_title || 'Prestation'}
                                    </div>
                                    <div className="text-[10px] text-slate-600 truncate flex items-center justify-between gap-1 mt-0.5">
                                      <span className="truncate">{b.client_name}</span>
                                      <span className="font-mono text-[9px] font-bold shrink-0">
                                        {b.booking_time}
                                      </span>
                                    </div>
                                    {b.team_member_name && (
                                      <div className="text-[9px] font-semibold text-slate-500 truncate mt-0.5">
                                        {b.team_member_name.split(' ')[0]}
                                      </div>
                                    )}
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const navItems: Array<{
    id: StudioNavSection;
    label: string;
    icon: any;
    badge?: number;
  }> = [
    { id: 'dashboard', label: 'Tableau de bord', icon: LayoutDashboard },
    { id: 'calendar', label: isPlumber ? 'Planning' : 'Calendrier', icon: Calendar },
    {
      id: 'bookings',
      label: isPlumber ? 'Interventions & Devis' : 'Rendez-vous',
      icon: CalendarDays,
      badge: activeBookings.length
    },
    { id: 'payments', label: isPlumber ? 'Facturation' : 'Paiements & CA', icon: CreditCard },
    { id: 'customers', label: 'Clients', icon: Users, badge: allCustomers.length },
    { id: 'services', label: isPlumber ? 'Services' : 'Prestations', icon: ServiceIcon },
    { id: 'team', label: isPlumber ? 'Techniciens' : 'Équipe', icon: Sparkles },
    { id: 'gallery', label: isPlumber ? 'Chantiers' : 'Galerie', icon: ImageIcon }
  ];

  const activePoint =
    lineChartData.points[activeMonthIdx] ||
    lineChartData.points[lineChartData.points.length - 1];

  const maxRevBar = Math.max(
    ...monthlyAnalytics.map((m) => Math.max(m.confirmedRev, m.otherRev)),
    100
  );

  return (
    <div className="min-h-screen flex bg-[#f4f5f8] text-slate-900 font-sans w-full">
      {/* ======================================================== */}
      {/* 1. LIGHT STUDIO PRO SIDEBAR                              */}
      {/* ======================================================== */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-60 bg-white border-r border-slate-200/80 flex flex-col justify-between transition-transform duration-300 lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col flex-1 min-h-0">
          {/* Top Brand Name (vibrant orange like screenshot) */}
          <div className="px-5 pt-5 pb-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              {logoUrl ? (
                <img
                  src={logoUrl}
                  alt={brandName}
                  className="w-8 h-8 rounded-lg object-contain border border-slate-200 bg-slate-50 shrink-0"
                />
              ) : null}
              <div className="min-w-0">
                <span className="text-base font-black tracking-tight uppercase block truncate" style={{ color: isPlumber ? '#052c52' : brandAccent }}>
                  {brandName}
                </span>
                {subtitle && (
                  <span className="text-[10px] text-slate-400 font-medium block truncate -mt-0.5">
                    {subtitle}
                  </span>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-1 rounded-lg text-slate-400 hover:bg-slate-100"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Nav Menu */}
          <nav className="flex-1 overflow-y-auto px-3 space-y-0.5 text-xs">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveNav(item.id);
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl font-semibold transition-all cursor-pointer ${
                    isActive
                      ? 'font-bold shadow-2xs border-r-[3px]'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                  style={isActive ? { backgroundColor: softAccentBg, color: brandAccent, borderColor: brandAccent } : undefined}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive ? '' : 'text-slate-400'
                      }`}
                      style={isActive ? { color: brandAccent } : undefined}
                    />
                    <span className="truncate">{item.label}</span>
                  </div>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span
                      className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                        isActive
                          ? 'text-white'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                      style={isActive ? { backgroundColor: brandAccent } : undefined}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}

            <div className="pt-2 mt-2 border-t border-slate-100 space-y-0.5">
              <Link
                href={`/editor/${siteId}`}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-semibold text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-all"
              >
                <Palette className="w-4 h-4 text-slate-400 shrink-0" />
                <span>Personnaliser</span>
              </Link>

              <button
                type="button"
                onClick={() => {
                  setSidebarOpen(false);
                  onOpenSettingsModal();
                }}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-semibold text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-all cursor-pointer"
              >
                <Settings className="w-4 h-4 text-slate-400 shrink-0" />
                <span>Paramètres</span>
              </button>

              <button
                type="button"
                onClick={onLogout}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-semibold text-slate-600 hover:bg-rose-50 hover:text-rose-600 transition-all cursor-pointer"
              >
                <LogOut className="w-4 h-4 text-slate-400 shrink-0" />
                <span>Déconnexion</span>
              </button>
            </div>
          </nav>
        </div>

        {/* Bottom Stacked CTAs (matching screenshot) */}
        <div className="p-4 border-t border-slate-100 space-y-2">
          <button
            type="button"
            onClick={() => onOpenBookingDrawer({ date: selectedDate })}
            className="w-full py-2.5 px-3 rounded-xl text-white font-bold text-xs shadow-sm transition-all hover:brightness-95 flex items-center justify-center gap-1.5 cursor-pointer"
            style={{ backgroundColor: ctaBg }}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{isPlumber ? 'Nouvelle intervention' : 'Ajouter un client'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenAddMemberModal}
            className="w-full py-2.5 px-3 rounded-xl text-white font-bold text-xs shadow-sm transition-all hover:brightness-95 flex items-center justify-center gap-1.5 cursor-pointer"
            style={{ backgroundColor: secondaryCtaBg }}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{isPlumber ? 'Ajouter un technicien' : 'Ajouter un coiffeur'}</span>
          </button>

          <Link
            href={`/sites/${site?.subdomain_slug || defaultSlug}`}
            target="_blank"
            className={`w-full py-1.5 px-3 rounded-lg text-[11px] font-semibold text-slate-500 flex items-center justify-center gap-1.5 transition-colors ${isPlumber ? 'hover:text-[#008bd2] hover:bg-sky-50/70' : 'hover:text-[#ff5722] hover:bg-orange-50/50'}`}
          >
            <ExternalLink className="w-3 h-3" />
            <span>Voir le site en ligne</span>
          </Link>
        </div>
      </aside>

      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-black/40 z-30 lg:hidden backdrop-blur-xs"
        />
      )}

      {/* ======================================================== */}
      {/* 2. MAIN WORKSPACE AREA                                   */}
      {/* ======================================================== */}
      <div className="flex-1 lg:ml-60 flex flex-col min-h-screen min-w-0">
        {/* Top Utility Header Bar */}
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-2.5">
          {/* Left: Salon Pill + Staff Filter + Date Navigator */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50"
            >
              <Menu className="w-4 h-4" />
            </button>

            {/* Select Site Pill */}
            <Link
              href={`/sites/${site?.subdomain_slug || defaultSlug}`}
              target="_blank"
              className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700"
              title="Ouvrir le site public"
            >
              <ServiceIcon className="w-3.5 h-3.5" style={{ color: brandAccent }} />
              <span className="max-w-[140px] truncate">{brandName}</span>
              <ExternalLink className="w-3 h-3 text-slate-400" />
            </Link>

            {/* Staff Filter Select */}
            <div className="relative">
              <select
                value={selectedStaffFilter}
                onChange={(e) => setSelectedStaffFilter(e.target.value)}
                className="appearance-none bg-white border border-slate-200 hover:border-slate-300 rounded-xl pl-3 pr-7 py-1.5 text-xs font-semibold text-slate-700 outline-none cursor-pointer"
              >
                <option value="ALL">
                  {isPlumber ? `Tous les techniciens (${teamMembers.length})` : `Équipe en service (${teamMembers.length})`}
                </option>
                {teamMembers.map((tm) => (
                  <option key={tm.id} value={tm.id}>
                    {tm.name}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            {/* Date Navigator (< Aujourd'hui > Aller à) */}
            <div className="flex items-center gap-1 relative">
              <button
                type="button"
                onClick={() => setSelectedDate(addDaysIso(selectedDate, -1))}
                className="p-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 cursor-pointer"
                title="Jour précédent"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setSelectedDate(todayIso)}
                className={`px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
                  selectedDate === todayIso
                    ? 'font-bold'
                    : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                }`}
                style={selectedDate === todayIso ? { borderColor: brandAccent, backgroundColor: softAccentBg, color: brandAccent } : undefined}
              >
                Aujourd’hui
              </button>
              <button
                type="button"
                onClick={() => setSelectedDate(addDaysIso(selectedDate, 1))}
                className="p-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 cursor-pointer"
                title="Jour suivant"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setShowDateJumpInput((v) => !v)}
                className="px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-600 cursor-pointer"
              >
                Aller à
              </button>
              {showDateJumpInput && (
                <div className="absolute top-full left-0 mt-1.5 z-30 bg-white border border-slate-200 rounded-xl shadow-lg p-2 flex items-center gap-2">
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => {
                      if (e.target.value) setSelectedDate(e.target.value);
                      setShowDateJumpInput(false);
                    }}
                    className="text-xs border border-slate-200 rounded-lg px-2 py-1 outline-none"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Right: Layout Mode Switcher + Print + Bell + Palette + Owner Avatar */}
          <div className="flex items-center gap-2">
            {/* Switch between Classic & Studio Pro */}
            <div
              className="flex items-center p-0.5 rounded-xl bg-slate-100 border border-slate-200 text-[11px]"
              title="Choisir l'affichage de votre Espace Propriétaire"
            >
              <button
                type="button"
                onClick={() => onSwitchLayout('classic')}
                className="px-2.5 py-1 rounded-lg font-semibold text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
              >
                Classique
              </button>
              <button
                type="button"
                className="px-2.5 py-1 rounded-lg font-bold bg-white shadow-2xs"
                style={{ color: brandAccent }}
              >
                Studio Pro
              </button>
            </div>

            <button
              type="button"
              onClick={() => window.print()}
              className="hidden md:flex w-8 h-8 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 items-center justify-center text-slate-600 cursor-pointer"
              title="Imprimer le planning"
            >
              <Printer className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveNav('bookings');
                triggerToast(`${activeBookings.length} ${isPlumber ? 'interventions actives' : 'rendez-vous actifs'}`);
              }}
              className="relative w-8 h-8 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 flex items-center justify-center text-slate-600 cursor-pointer"
              title={isPlumber ? 'Voir les interventions' : 'Voir les rendez-vous'}
            >
              <Bell className="w-3.5 h-3.5" />
              {activeBookings.length > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full text-white text-[9px] font-bold flex items-center justify-center" style={{ backgroundColor: brandAccent }}>
                  {activeBookings.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={onOpenThemeModal}
              className="hidden sm:flex w-8 h-8 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 items-center justify-center text-slate-600 cursor-pointer"
              title="Couleurs & Ambiances"
            >
              <Palette className="w-3.5 h-3.5" />
            </button>

            {/* Owner Profile */}
            <button
              type="button"
              onClick={onOpenSettingsModal}
              className="flex items-center gap-2 pl-2 pr-1 py-1 rounded-full hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <span className="hidden md:inline text-xs font-bold text-slate-700 max-w-[120px] truncate">
                {ownerName}
              </span>
              {logoUrl ? (
                <img
                  src={logoUrl}
                  alt={ownerName}
                  className="w-8 h-8 rounded-full object-cover border border-slate-200"
                />
              ) : (
                <div className="w-8 h-8 rounded-full text-white font-bold text-xs flex items-center justify-center" style={{ backgroundColor: ctaBg }}>
                  {ownerName.charAt(0).toUpperCase()}
                </div>
              )}
            </button>
          </div>
        </header>

        {/* Main Scrollable Content */}
        <main className="flex-1 p-4 sm:p-6 max-w-[1600px] w-full mx-auto">
          {/* ====================================================== */}
          {/* VIEW 1: OVERVIEW DASHBOARD (INSPIRED BY SCREENSHOT)    */}
          {/* ====================================================== */}
          {activeNav === 'dashboard' && (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
              {/* CENTER PANEL (8 cols on XL) */}
              <div className="xl:col-span-8 space-y-5 min-w-0">
                {/* Overview Card Container */}
                <div className="bg-white rounded-2xl border border-slate-100 shadow-xs p-4 sm:p-5 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-base font-bold text-slate-900">Vue d’ensemble</h2>
                    <div className="relative">
                      <select
                        value={periodFilter}
                        onChange={(e) => setPeriodFilter(e.target.value as any)}
                        className="appearance-none bg-slate-50 border border-slate-200 rounded-xl pl-3 pr-7 py-1.5 text-xs font-semibold text-slate-700 outline-none cursor-pointer"
                      >
                        <option value="all">Toute l’activité</option>
                        <option value="month">Ce mois</option>
                        <option value="week">Cette semaine</option>
                        <option value="today">Ce jour</option>
                      </select>
                      <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>

                  {/* 4 Vibrant Gradient KPI Cards */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                    {/* Card 1: Gradient — Total Clients */}
                    <button
                      type="button"
                      onClick={() => setActiveNav('customers')}
                      className={`relative overflow-hidden rounded-2xl p-4 text-left text-white bg-gradient-to-br shadow-sm hover:shadow-md transition-all cursor-pointer group ${
                        isPlumber ? 'from-[#052c52] to-[#008bd2]' : 'from-[#ff5722] to-[#ff7849]'
                      }`}
                    >
                      <svg
                        viewBox="0 0 120 80"
                        className="absolute right-0 bottom-0 w-24 h-16 opacity-20 pointer-events-none"
                      >
                        <path
                          d="M10,70 Q40,20 75,45 T120,10 L120,80 L0,80 Z"
                          fill="#ffffff"
                        />
                      </svg>
                      <div className="flex items-center justify-between mb-3">
                        <div className="w-7 h-7 rounded-lg bg-white/20 flex items-center justify-center">
                          <Users className="w-4 h-4 text-white" />
                        </div>
                        <MoreHorizontal className="w-4 h-4 text-white/80" />
                      </div>
                      <div className="text-2xl sm:text-3xl font-black leading-none">
                        {periodClientsCount}
                      </div>
                      <div className="text-[11px] font-medium text-white/90 mt-1.5">
                        Total Clients
                      </div>
                    </button>

                    {/* Card 2: Emerald — Total Rendez-vous */}
                    <button
                      type="button"
                      onClick={() => setActiveNav('bookings')}
                      className="relative overflow-hidden rounded-2xl p-4 text-left text-white bg-gradient-to-br from-[#00b894] to-[#00cec9] shadow-sm hover:shadow-md transition-all cursor-pointer group"
                    >
                      <svg
                        viewBox="0 0 120 80"
                        className="absolute right-0 bottom-0 w-24 h-16 opacity-20 pointer-events-none"
                      >
                        <path
                          d="M10,70 Q50,30 85,50 T120,15 L120,80 L0,80 Z"
                          fill="#ffffff"
                        />
                      </svg>
                      <div className="flex items-center justify-between mb-3">
                        <div className="w-7 h-7 rounded-lg bg-white/20 flex items-center justify-center">
                          <CalendarDays className="w-4 h-4 text-white" />
                        </div>
                        <MoreHorizontal className="w-4 h-4 text-white/80" />
                      </div>
                      <div className="text-2xl sm:text-3xl font-black leading-none">
                        {periodBookings.length}
                      </div>
                      <div className="text-[11px] font-medium text-white/90 mt-1.5">
                        {isPlumber ? 'Interventions & Devis' : 'Total Rendez-vous'}
                      </div>
                    </button>

                    {/* Card 3: Blue — Prestations / Services */}
                    <button
                      type="button"
                      onClick={() => setActiveNav('services')}
                      className="relative overflow-hidden rounded-2xl p-4 text-left text-white bg-gradient-to-br from-[#2563eb] to-[#3b82f6] shadow-sm hover:shadow-md transition-all cursor-pointer group"
                    >
                      <svg
                        viewBox="0 0 120 80"
                        className="absolute right-0 bottom-0 w-24 h-16 opacity-20 pointer-events-none"
                      >
                        <path
                          d="M10,65 Q45,15 80,45 T120,20 L120,80 L0,80 Z"
                          fill="#ffffff"
                        />
                      </svg>
                      <div className="flex items-center justify-between mb-3">
                        <div className="w-7 h-7 rounded-lg bg-white/20 flex items-center justify-center">
                          <ServiceIcon className="w-4 h-4 text-white" />
                        </div>
                        <MoreHorizontal className="w-4 h-4 text-white/80" />
                      </div>
                      <div className="text-2xl sm:text-3xl font-black leading-none">
                        {services.length}
                      </div>
                      <div className="text-[11px] font-medium text-white/90 mt-1.5">
                        {isPlumber ? 'Services Plomberie' : 'Prestations'} · ~{avgServicePrice} €
                      </div>
                    </button>

                    {/* Card 4: Gold/Yellow — Revenus */}
                    <button
                      type="button"
                      onClick={() => setActiveNav('payments')}
                      className="relative overflow-hidden rounded-2xl p-4 text-left text-white bg-gradient-to-br from-[#f59e0b] to-[#fbbf24] shadow-sm hover:shadow-md transition-all cursor-pointer group"
                    >
                      <svg
                        viewBox="0 0 120 80"
                        className="absolute right-0 bottom-0 w-24 h-16 opacity-20 pointer-events-none"
                      >
                        <path
                          d="M10,70 Q40,25 80,45 T120,10 L120,80 L0,80 Z"
                          fill="#ffffff"
                        />
                      </svg>
                      <div className="flex items-center justify-between mb-3">
                        <div className="w-7 h-7 rounded-lg bg-white/20 flex items-center justify-center">
                          <TrendingUp className="w-4 h-4 text-white" />
                        </div>
                        <MoreHorizontal className="w-4 h-4 text-white/80" />
                      </div>
                      <div className="text-2xl sm:text-3xl font-black leading-none truncate">
                        {periodRevenue.toLocaleString('fr-FR')} €
                      </div>
                      <div className="text-[11px] font-medium text-white/90 mt-1.5">
                        Chiffre d’affaires
                      </div>
                    </button>
                  </div>
                </div>

                {/* Unified Tabbed Workspace: Planning du jour | Statistiques | Évolution des revenus */}
                <div className="bg-white rounded-2xl border border-slate-100 shadow-xs overflow-hidden">
                  {/* Single-Line Horizontal Tab Bar */}
                  <div
                    role="tablist"
                    aria-label="Vues principales du tableau de bord"
                    className="flex items-center gap-1 sm:gap-2 px-3 sm:px-5 pt-3 border-b border-slate-100 overflow-x-auto bg-slate-50/40"
                  >
                    {[
                      {
                        id: 'schedule' as const,
                        label: 'Planning du jour',
                        icon: CalendarDays,
                        badge: weekScheduleBookings.length
                      },
                      {
                        id: 'stats' as const,
                        label: 'Statistiques',
                        icon: TrendingUp
                      },
                      {
                        id: 'revenue' as const,
                        label: 'Évolution des revenus',
                        icon: CreditCard
                      }
                    ].map((tab) => {
                      const TabIcon = tab.icon;
                      const isActive = overviewTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          role="tab"
                          aria-selected={isActive}
                          onClick={() => setOverviewTab(tab.id)}
                          className={`inline-flex items-center gap-2 px-3.5 py-2.5 text-xs sm:text-[13px] font-bold whitespace-nowrap shrink-0 rounded-t-xl border-b-2 -mb-px transition-all cursor-pointer ${
                            isActive
                              ? 'bg-white shadow-2xs'
                              : 'border-transparent text-slate-500 hover:text-slate-800 hover:bg-white/70'
                          }`}
                          style={
                            isActive
                              ? {
                                  borderColor: brandAccent,
                                  color: brandAccent
                                }
                              : undefined
                          }
                        >
                          <TabIcon className="w-4 h-4 shrink-0" />
                          <span>{tab.label}</span>
                          {typeof tab.badge === 'number' && tab.badge > 0 && (
                            <span
                              className="px-1.5 py-0.5 rounded-full text-[10px] font-bold leading-none"
                              style={
                                isActive
                                  ? { backgroundColor: softAccentBg, color: brandAccent }
                                  : { backgroundColor: '#e2e8f0', color: '#475569' }
                              }
                            >
                              {tab.badge}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Active Tab Content */}
                  <div className="p-4 sm:p-5">
                    {overviewTab === 'schedule' && renderDayScheduleMatrix(false, true)}

                    {overviewTab === 'stats' && (
                      <div className="space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <h3 className="text-sm sm:text-base font-bold text-slate-900">
                              Statistiques
                            </h3>
                            <p className="text-[11px] text-slate-400">
                              Activité dynamique des 6 derniers mois
                            </p>
                          </div>

                          {/* Metric Switcher */}
                          <div className="flex items-center gap-4 border-b border-slate-100 text-xs">
                            {[
                              { id: 'appointments', label: isPlumber ? 'Interventions' : 'Rendez-vous' },
                              { id: 'services', label: isPlumber ? 'Services' : 'Prestations' },
                              { id: 'revenue', label: 'Revenus' }
                            ].map((t) => {
                              const isActive = statTab === t.id;
                              return (
                                <button
                                  key={t.id}
                                  type="button"
                                  onClick={() => setStatTab(t.id as any)}
                                  className={`pb-2 font-semibold transition-colors border-b-2 -mb-px cursor-pointer ${
                                    isActive
                                      ? 'text-slate-900 font-bold'
                                      : 'border-transparent text-slate-400 hover:text-slate-700'
                                  }`}
                                  style={isActive ? { borderColor: brandAccent } : undefined}
                                >
                                  {t.label}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Interactive SVG Bezier Chart */}
                        <div className="w-full pt-2">
                          <svg
                            viewBox={`0 0 ${lineChartData.width} ${lineChartData.height}`}
                            className="w-full h-52 sm:h-56 overflow-visible"
                          >
                            <defs>
                              <linearGradient id="studioLineFill" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor={brandAccent} stopOpacity="0.22" />
                                <stop offset="100%" stopColor={brandAccent} stopOpacity="0.01" />
                              </linearGradient>
                            </defs>

                            {/* Area & Curve */}
                            {lineChartData.areaPath && (
                              <path d={lineChartData.areaPath} fill="url(#studioLineFill)" />
                            )}
                            {lineChartData.linePath && (
                              <path
                                d={lineChartData.linePath}
                                fill="none"
                                stroke={brandAccent}
                                strokeWidth="2.5"
                                strokeLinecap="round"
                              />
                            )}

                            {/* Active dashed vertical guide + floating badge */}
                            {activePoint && (
                              <>
                                <line
                                  x1={activePoint.x}
                                  y1={activePoint.y}
                                  x2={activePoint.x}
                                  y2={lineChartData.bottomY}
                                  stroke="#cbd5e1"
                                  strokeDasharray="3 3"
                                  strokeWidth="1.5"
                                />
                                <circle
                                  cx={activePoint.x}
                                  cy={Math.max(22, activePoint.y - 22)}
                                  r="19"
                                  fill={brandAccent}
                                  className="drop-shadow-sm"
                                />
                                <text
                                  x={activePoint.x}
                                  y={Math.max(22, activePoint.y - 24)}
                                  textAnchor="middle"
                                  fill="#ffffff"
                                  fontSize="9.5"
                                  fontWeight="800"
                                >
                                  {statTab === 'revenue'
                                    ? `${activePoint.value}€`
                                    : activePoint.value}
                                </text>
                                <text
                                  x={activePoint.x}
                                  y={Math.max(22, activePoint.y - 14)}
                                  textAnchor="middle"
                                  fill={isPlumber ? '#e0f2fe' : '#ffe4d6'}
                                  fontSize="6.8"
                                  fontWeight="600"
                                >
                                  {statTab === 'revenue'
                                    ? 'CA'
                                    : statTab === 'services'
                                      ? (isPlumber ? 'Services' : 'Soins')
                                      : (isPlumber ? 'Interv.' : 'RDV')}
                                </text>
                              </>
                            )}

                            {/* Interactive nodes + X labels */}
                            {lineChartData.points.map((pt, i) => {
                              const isSel = i === activeMonthIdx;
                              return (
                                <g
                                  key={i}
                                  className="cursor-pointer"
                                  onMouseEnter={() => setActiveMonthIdx(i)}
                                  onClick={() => setActiveMonthIdx(i)}
                                >
                                  <circle
                                    cx={pt.x}
                                    cy={pt.y}
                                    r={isSel ? 5 : 3.5}
                                    fill="#ffffff"
                                    stroke={brandAccent}
                                    strokeWidth={isSel ? 2.5 : 1.5}
                                  />
                                  <text
                                    x={pt.x}
                                    y={lineChartData.bottomY + 18}
                                    textAnchor="middle"
                                    fill={isSel ? '#0f172a' : '#94a3b8'}
                                    fontSize="10"
                                    fontWeight={isSel ? '700' : '500'}
                                  >
                                    {pt.label}
                                  </text>
                                </g>
                              );
                            })}
                          </svg>
                        </div>
                      </div>
                    )}

                    {overviewTab === 'revenue' && (
                      <div className="space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <h3 className="text-sm sm:text-base font-bold text-slate-900">
                              Évolution des revenus
                            </h3>
                            <p className="text-[11px] text-slate-400">
                              Encaissé vs En attente / Annulé
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setActiveNav('payments')}
                            className="text-xs font-bold hover:underline cursor-pointer"
                            style={{ color: brandAccent }}
                          >
                            Détails →
                          </button>
                        </div>

                        {/* Legend */}
                        <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-500 font-medium">
                          <span className="inline-flex items-center gap-1.5">
                            <span
                              className="w-2.5 h-2.5 rounded-xs"
                              style={{ backgroundColor: brandAccent }}
                            />{' '}
                            &lt; 500 €
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded-xs bg-[#2563eb]" /> 500–1500 €
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded-xs bg-[#00b894]" /> 1500 €+
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded-xs bg-slate-300" /> Attente
                          </span>
                        </div>

                        {/* Dynamic Bar Chart */}
                        <div className="pt-2">
                          <div className="h-44 flex items-end justify-between gap-3 border-b border-slate-100 pb-2 px-2">
                            {monthlyAnalytics.map((m, idx) => {
                              const mainH = Math.max(
                                m.confirmedRev > 0 ? 14 : 4,
                                Math.round((m.confirmedRev / maxRevBar) * 140)
                              );
                              const otherH = Math.max(
                                m.otherRev > 0 ? 10 : 3,
                                Math.round((m.otherRev / maxRevBar) * 140)
                              );
                              const mainColor =
                                m.confirmedRev >= 1500
                                  ? '#00b894'
                                  : m.confirmedRev >= 500
                                    ? '#2563eb'
                                    : brandAccent;

                              return (
                                <div
                                  key={m.ym}
                                  onMouseEnter={() => setHoveredRevMonthIdx(idx)}
                                  onMouseLeave={() => setHoveredRevMonthIdx(null)}
                                  onClick={() => setHoveredRevMonthIdx(idx)}
                                  className="flex-1 flex flex-col items-center justify-end gap-1 relative cursor-pointer group"
                                >
                                  {hoveredRevMonthIdx === idx && (
                                    <div className="absolute -top-9 left-1/2 -translate-x-1/2 z-20 whitespace-nowrap px-2.5 py-1 rounded-lg bg-slate-900 text-white text-[10px] font-bold shadow-md">
                                      {m.confirmedRev} € ({m.appointments} {isPlumber ? 'interv.' : 'RDV'})
                                    </div>
                                  )}
                                  <div className="flex items-end gap-1.5 h-[144px]">
                                    <div
                                      className="w-3.5 sm:w-5 rounded-t-full transition-all duration-300 group-hover:brightness-110"
                                      style={{ height: `${mainH}px`, backgroundColor: mainColor }}
                                      title={`Confirmé : ${m.confirmedRev} €`}
                                    />
                                    <div
                                      className="w-2.5 sm:w-3.5 rounded-t-full bg-slate-200 transition-all duration-300"
                                      style={{ height: `${otherH}px` }}
                                      title={`Attente/Annulé : ${m.otherRev} €`}
                                    />
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                          <div className="flex items-center justify-between pt-2 px-2 text-[11px] font-medium text-slate-400">
                            {monthlyAnalytics.map((m) => (
                              <span key={m.ym} className="flex-1 text-center">
                                {m.label}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* RIGHT RAIL (4 cols on XL): Upcoming Appointments + Interactive Calendar Strip */}
              <div className="xl:col-span-4 space-y-4">
                <div className="bg-white rounded-2xl border border-slate-100 shadow-xs p-4 sm:p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm sm:text-base font-bold text-slate-900">
                      {isPlumber ? 'Prochaines interventions' : 'Prochains rendez-vous'}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setActiveNav('bookings')}
                      className="text-[11px] font-bold hover:underline cursor-pointer"
                      style={{ color: brandAccent }}
                    >
                      Tout voir
                    </button>
                  </div>

                  {/* Month & Week Navigation */}
                  <div className="flex items-center justify-between text-xs font-bold text-slate-800">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-500" />
                      <span>{selectedMonthLabel}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setSelectedDate(addDaysIso(selectedDate, -7))}
                        className="p-1 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer"
                        title="Semaine précédente"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedDate(addDaysIso(selectedDate, 7))}
                        className="p-1 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer"
                        title="Semaine suivante"
                      >
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* 7-Day Interactive Week Strip (Sun..Sat) */}
                  <div className="grid grid-cols-7 gap-1 text-center">
                    {weekStripDays.map((day) => {
                      const isSel = day.iso === selectedDate;
                      return (
                        <button
                          key={day.iso}
                          type="button"
                          onClick={() => setSelectedDate(day.iso)}
                          className={`py-2 px-1 rounded-xl flex flex-col items-center gap-1 transition-all cursor-pointer ${
                            isSel
                              ? 'text-white shadow-sm'
                              : 'hover:bg-slate-50 text-slate-700'
                          }`}
                          style={isSel ? { backgroundColor: brandAccent } : undefined}
                        >
                          <span
                            className={`text-[10px] font-medium ${
                              isSel ? 'text-white/90' : 'text-slate-400'
                            }`}
                          >
                            {day.dayShort}
                          </span>
                          <span className="text-xs font-bold">{day.dayNum}</span>
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              day.count > 0
                                ? isSel
                                  ? 'bg-white'
                                  : ''
                                : 'bg-transparent'
                            }`}
                            style={day.count > 0 && !isSel ? { backgroundColor: brandAccent } : undefined}
                          />
                        </button>
                      );
                    })}
                  </div>

                  {/* Appointment Cards List */}
                  <div className="space-y-2.5 pt-1 max-h-[620px] overflow-y-auto pr-0.5">
                    {rightRailAppointments.exactDay.length === 0 &&
                    rightRailAppointments.nextOnes.length === 0 ? (
                      <div className="p-6 text-center rounded-2xl bg-slate-50 border border-slate-100 space-y-2">
                        <CalendarDays className="w-7 h-7 text-slate-300 mx-auto" />
                        <p className="text-xs text-slate-500">
                          {isPlumber ? 'Aucune intervention prévue pour le moment.' : 'Aucun rendez-vous prévu pour le moment.'}
                        </p>
                        <button
                          type="button"
                          onClick={() => onOpenBookingDrawer({ date: selectedDate })}
                          className="px-3 py-1.5 rounded-lg text-white text-[11px] font-bold cursor-pointer hover:brightness-95"
                          style={{ backgroundColor: ctaBg }}
                        >
                          + {isPlumber ? 'Planifier une intervention' : 'Planifier un RDV'}
                        </button>
                      </div>
                    ) : (
                      <>
                        {rightRailAppointments.exactDay.length > 0 && (
                          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            {formatFrenchLongDate(selectedDate)} ({rightRailAppointments.exactDay.length})
                          </div>
                        )}
                        {rightRailAppointments.exactDay.map((b) => {
                          const sCol = getStaffColor(b.team_member_name, b.team_member_id);
                          const st = getStatusBadge(b.status);
                          const isMenuOpen = selectedBookingMenuId === b.id;
                          return (
                            <div
                              key={b.id}
                              className="p-3 rounded-2xl bg-white border border-slate-100 hover:border-slate-200 shadow-2xs flex items-center justify-between gap-2.5 relative transition-all"
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <div
                                  className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-xs shrink-0"
                                  style={{
                                    backgroundColor: sCol.bg,
                                    color: sCol.text
                                  }}
                                >
                                  {(b.client_name || 'C').slice(0, 2).toUpperCase()}
                                </div>
                                <div className="min-w-0">
                                  <div className="text-xs font-bold text-slate-900 truncate flex items-center gap-1.5">
                                    <span className="truncate">{b.client_name}</span>
                                    {b.status !== 'CONFIRMED' && (
                                      <span className={`text-[9px] px-1.5 py-0.5 rounded-full border ${st.cls}`}>
                                        {st.label}
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-[11px] text-slate-500 truncate">
                                    {b.service_title}
                                  </div>
                                  <div className="text-[10px] text-slate-400 truncate mt-0.5">
                                    {b.booking_time} · {b.team_member_name?.split(' ')[0] || 'Équipe'}
                                  </div>
                                </div>
                              </div>

                              <div className="flex flex-col items-end gap-1 shrink-0">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setSelectedBookingMenuId(isMenuOpen ? null : b.id)
                                  }
                                  className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 cursor-pointer"
                                >
                                  <MoreHorizontal className="w-3.5 h-3.5" />
                                </button>
                                <span
                                  className="text-xs font-black"
                                  style={{ color: sCol.hex }}
                                >
                                  {Number(b.total_price || b.price || 45)} €
                                </span>
                              </div>

                              {isMenuOpen && (
                                <div className="absolute right-3 top-10 z-30 w-40 bg-white border border-slate-200 rounded-xl shadow-xl p-1 text-[11px]">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      onUpdateBookingStatus(b.id, 'CONFIRMED');
                                      setSelectedBookingMenuId(null);
                                    }}
                                    className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-emerald-50 text-emerald-700 font-semibold"
                                  >
                                    ✓ Confirmer
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      onUpdateBookingStatus(b.id, 'COMPLETED');
                                      setSelectedBookingMenuId(null);
                                    }}
                                    className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-blue-50 text-blue-700 font-semibold"
                                  >
                                    ★ Marquer terminé
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      onUpdateBookingStatus(b.id, 'CANCELLED');
                                      setSelectedBookingMenuId(null);
                                    }}
                                    className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-amber-50 text-amber-700 font-semibold"
                                  >
                                    ✕ Annuler
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setSelectedBookingMenuId(null);
                                      onDeleteBooking(b.id);
                                    }}
                                    className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-rose-50 text-rose-600 font-semibold"
                                  >
                                    Supprimer
                                  </button>
                                </div>
                              )}
                            </div>
                          );
                        })}

                        {rightRailAppointments.nextOnes.length > 0 && (
                          <div className="pt-2 space-y-2">
                            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                              À venir prochainement
                            </div>
                            {rightRailAppointments.nextOnes.map((b) => {
                              const sCol = getStaffColor(b.team_member_name, b.team_member_id);
                              return (
                                <div
                                  key={b.id}
                                  onClick={() => setSelectedDate(b.booking_date)}
                                  className="p-2.5 rounded-xl bg-slate-50/70 hover:bg-white border border-slate-100 hover:border-slate-200 flex items-center justify-between gap-2 cursor-pointer transition-all"
                                >
                                  <div className="flex items-center gap-2.5 min-w-0">
                                    <div
                                      className="w-9 h-9 rounded-xl flex items-center justify-center font-bold text-[11px] shrink-0"
                                      style={{
                                        backgroundColor: sCol.bg,
                                        color: sCol.text
                                      }}
                                    >
                                      {(b.client_name || 'C').slice(0, 2).toUpperCase()}
                                    </div>
                                    <div className="min-w-0">
                                      <div className="text-xs font-bold text-slate-900 truncate">
                                        {b.client_name}
                                      </div>
                                      <div className="text-[10px] text-slate-500 truncate">
                                        {b.booking_date} · {b.booking_time} · {b.service_title}
                                      </div>
                                    </div>
                                  </div>
                                  <span
                                    className="text-xs font-black shrink-0"
                                    style={{ color: sCol.hex }}
                                  >
                                    {Number(b.total_price || b.price || 45)} €
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenBookingDrawer({ date: selectedDate })}
                    className={`w-full py-2.5 rounded-xl border border-dashed text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                      isPlumber
                        ? 'border-sky-300 bg-sky-50/70 hover:bg-sky-100/70 text-[#008bd2]'
                        : 'border-orange-300 bg-[#fff8f5] hover:bg-[#fff1ec] text-[#ff5722]'
                    }`}
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{isPlumber ? 'Nouvelle intervention ce jour' : 'Nouveau rendez-vous ce jour'}</span>
                  </button>
                </div>

                {/* Compact Quick Config Links (matching owner utilities) */}
                <div className="bg-white rounded-2xl border border-slate-100 shadow-xs p-4 space-y-2.5">
                  <div className="text-xs font-bold text-slate-900">
                    {isPlumber ? 'Actions rapides de l’entreprise' : 'Actions rapides du salon'}
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    <button
                      type="button"
                      onClick={onOpenCameraModal}
                      className="p-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 font-semibold text-left flex items-center gap-1.5 cursor-pointer"
                    >
                      <ImageIcon className="w-3.5 h-3.5" style={{ color: brandAccent }} />
                      <span className="truncate">Bannière site</span>
                    </button>
                    <button
                      type="button"
                      onClick={onOpenDomainModal}
                      className="p-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 font-semibold text-left flex items-center gap-1.5 cursor-pointer"
                    >
                      <Globe className="w-3.5 h-3.5 text-[#2563eb]" />
                      <span className="truncate">Nom de domaine</span>
                    </button>
                    <button
                      type="button"
                      onClick={onOpenTransactionalModal}
                      className="p-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 font-semibold text-left flex items-center gap-1.5 cursor-pointer"
                    >
                      <Mail className="w-3.5 h-3.5 text-[#00b894]" />
                      <span className="truncate">Alertes email</span>
                    </button>
                    <button
                      type="button"
                      onClick={onOpenAssistanceModal}
                      className="p-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 font-semibold text-left flex items-center gap-1.5 cursor-pointer"
                    >
                      <Headphones className="w-3.5 h-3.5 text-[#f59e0b]" />
                      <span className="truncate">Assistance</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ====================================================== */}
          {/* VIEW 2: FULL-WIDTH CALENDAR SCHEDULE                   */}
          {/* ====================================================== */}
          {activeNav === 'calendar' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    {isPlumber ? 'Planning complet & Interventions' : 'Calendrier & Planning complet'}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {isPlumber
                      ? 'Vue horaire multi-techniciens — cliquez sur un créneau libre pour planifier une intervention.'
                      : 'Vue horaire multi-coiffeurs — cliquez sur un créneau libre pour créer un rendez-vous.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenBookingDrawer({ date: selectedDate })}
                  className="px-4 py-2 rounded-xl text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer hover:brightness-95"
                  style={{ backgroundColor: ctaBg }}
                >
                  <Plus className="w-4 h-4" />
                  <span>{isPlumber ? 'Nouvelle intervention' : 'Nouveau rendez-vous'}</span>
                </button>
              </div>
              {renderDayScheduleMatrix(true)}
            </div>
          )}

          {/* ====================================================== */}
          {/* VIEW 3: APPOINTMENTS LIST (ALL BOOKINGS)               */}
          {/* ====================================================== */}
          {activeNav === 'bookings' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    {isPlumber ? `Interventions & Demandes de devis (${bookings.length})` : `Tous les rendez-vous (${bookings.length})`}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {isPlumber
                      ? 'Filtrez, planifiez ou suivez l’avancement de chaque intervention et demande de devis.'
                      : 'Filtrez, confirmez ou mettez à jour chaque réservation en un clic.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenBookingDrawer({ date: selectedDate })}
                  className="px-4 py-2 rounded-xl text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer self-start sm:self-auto hover:brightness-95"
                  style={{ backgroundColor: ctaBg }}
                >
                  <Plus className="w-4 h-4" />
                  <span>{isPlumber ? 'Ajouter une intervention' : 'Ajouter un rendez-vous'}</span>
                </button>
              </div>

              <div className="bg-white rounded-2xl border border-slate-100 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={bookingSearch}
                    onChange={(e) => setBookingSearch(e.target.value)}
                    placeholder={isPlumber ? 'Rechercher client, service, technicien...' : 'Rechercher client, soin, coiffeur...'}
                    className={`w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none ${isPlumber ? 'focus:border-[#008bd2]' : 'focus:border-[#ff5722]'}`}
                  />
                </div>
                <div className="flex flex-wrap gap-1.5 text-xs">
                  {[
                    { id: 'ALL', label: 'Tous' },
                    { id: 'CONFIRMED', label: 'Confirmés' },
                    { id: 'PENDING', label: isPlumber ? 'Devis / En attente' : 'En attente' },
                    { id: 'COMPLETED', label: 'Terminés' },
                    { id: 'CANCELLED', label: 'Annulés' }
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setBookingStatusFilter(f.id as any)}
                      className={`px-3 py-1.5 rounded-xl font-semibold cursor-pointer ${
                        bookingStatusFilter === f.id
                          ? 'text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                      style={bookingStatusFilter === f.id ? { backgroundColor: brandAccent } : undefined}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-xs">
                {filteredBookingsList.length === 0 ? (
                  <div className="p-10 text-center text-xs text-slate-500">
                    {isPlumber ? 'Aucune intervention trouvée avec ces critères.' : 'Aucun rendez-vous trouvé avec ces critères.'}
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 border-b border-slate-100 text-[11px] font-bold text-slate-500 uppercase">
                        <tr>
                          <th className="px-4 py-3">Client</th>
                          <th className="px-4 py-3">{isPlumber ? 'Service / Devis' : 'Prestation'}</th>
                          <th className="px-4 py-3">{isPlumber ? 'Technicien' : 'Coiffeur'}</th>
                          <th className="px-4 py-3">Date & Heure</th>
                          <th className="px-4 py-3">Montant</th>
                          <th className="px-4 py-3">Statut</th>
                          <th className="px-4 py-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredBookingsList.map((b) => {
                          const st = getStatusBadge(b.status);
                          const sCol = getStaffColor(b.team_member_name, b.team_member_id);
                          return (
                            <tr key={b.id} className="hover:bg-slate-50/70">
                              <td className="px-4 py-3 font-bold text-slate-900">
                                <div>{b.client_name}</div>
                                <div className="text-[10px] font-normal text-slate-400">
                                  {b.client_phone || b.client_email}
                                </div>
                              </td>
                              <td className="px-4 py-3 text-slate-700 font-medium">
                                {b.service_title}
                              </td>
                              <td className="px-4 py-3">
                                <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
                                  <span
                                    className="w-2 h-2 rounded-full"
                                    style={{ backgroundColor: sCol.hex }}
                                  />
                                  {b.team_member_name || 'Équipe'}
                                </span>
                              </td>
                              <td className="px-4 py-3 font-mono text-slate-600">
                                {b.booking_date} · {b.booking_time}
                              </td>
                              <td className="px-4 py-3 font-black text-slate-900">
                                {Number(b.total_price || b.price || 45)} €
                              </td>
                              <td className="px-4 py-3">
                                <select
                                  value={b.status || 'CONFIRMED'}
                                  onChange={(e) =>
                                    onUpdateBookingStatus(b.id, e.target.value as any)
                                  }
                                  className={`px-2 py-1 rounded-lg border text-[11px] font-bold outline-none cursor-pointer ${st.cls}`}
                                >
                                  <option value="CONFIRMED">Confirmé</option>
                                  <option value="PENDING">En attente</option>
                                  <option value="COMPLETED">Terminé</option>
                                  <option value="CANCELLED">Annulé</option>
                                </select>
                              </td>
                              <td className="px-4 py-3 text-right">
                                <button
                                  type="button"
                                  onClick={() => onDeleteBooking(b.id)}
                                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                                  title="Supprimer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ====================================================== */}
          {/* VIEW 4: PAYMENTS & REVENUE ANALYTICS                   */}
          {/* ====================================================== */}
          {activeNav === 'payments' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    {isPlumber ? 'Facturation & Chiffre d’affaires' : 'Paiements & Chiffre d’affaires'}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {isPlumber
                      ? 'Suivi temps réel calculé sur l’ensemble de vos interventions et devis.'
                      : 'Suivi temps réel calculé sur l’ensemble de vos rendez-vous enregistrés.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleExportPaymentsCsv}
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <FileDown className="w-3.5 h-3.5" />
                  <span>Exporter en CSV</span>
                </button>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-xs">
                  <div className="text-xs text-slate-500 font-semibold">Revenus confirmés</div>
                  <div className="text-2xl font-black text-emerald-600 mt-1">
                    {paymentMetrics.confirmedSum.toLocaleString('fr-FR')} €
                  </div>
                </div>
                <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-xs">
                  <div className="text-xs text-slate-500 font-semibold">En attente</div>
                  <div className="text-2xl font-black text-amber-600 mt-1">
                    {paymentMetrics.pendingSum.toLocaleString('fr-FR')} €
                  </div>
                </div>
                <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-xs">
                  <div className="text-xs text-slate-500 font-semibold">Panier moyen</div>
                  <div className="text-2xl font-black text-[#2563eb] mt-1">
                    {paymentMetrics.avgBasket} €
                  </div>
                </div>
                <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-xs">
                  <div className="text-xs text-slate-500 font-semibold">
                    {isPlumber ? 'Interventions annulées' : 'Rendez-vous annulés'}
                  </div>
                  <div className="text-2xl font-black text-rose-500 mt-1">
                    {paymentMetrics.cancelledSum.toLocaleString('fr-FR')} €
                  </div>
                </div>
              </div>

              {/* Top Prestations by Revenue */}
              <div className="bg-white rounded-2xl border border-slate-100 shadow-xs p-5 space-y-3">
                <h3 className="text-sm font-bold text-slate-900">
                  {isPlumber ? 'Répartition du chiffre d’affaires par service' : 'Répartition du chiffre d’affaires par prestation'}
                </h3>
                {paymentMetrics.topServices.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    {isPlumber ? 'Aucun service facturé pour le moment.' : 'Aucune prestation facturée pour le moment.'}
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {paymentMetrics.topServices.map((item) => {
                      const pct =
                        totalRevenue > 0 ? Math.round((item.total / totalRevenue) * 100) : 0;
                      return (
                        <div key={item.title} className="space-y-1">
                          <div className="flex justify-between text-xs font-semibold">
                            <span className="text-slate-800">
                              {item.title} ({item.count} {isPlumber ? 'interv.' : 'RDV'})
                            </span>
                            <span className="font-black text-slate-900">
                              {item.total.toLocaleString('fr-FR')} € ({pct}%)
                            </span>
                          </div>
                          <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                            <div
                              className="h-full rounded-full"
                              style={{ width: `${Math.max(4, pct)}%`, backgroundColor: brandAccent }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ====================================================== */}
          {/* VIEW 5: CUSTOMERS DIRECTORY (COMPUTED FROM BOOKINGS)   */}
          {/* ====================================================== */}
          {activeNav === 'customers' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    Fichier Clients ({allCustomers.length})
                  </h2>
                  <p className="text-xs text-slate-500">
                    {isPlumber
                      ? 'Construit automatiquement à partir de vos interventions et demandes de devis.'
                      : 'Construit automatiquement à partir de vos réservations et fiches clients.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenBookingDrawer({ date: selectedDate })}
                  className="px-4 py-2 rounded-xl text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer hover:brightness-95"
                  style={{ backgroundColor: ctaBg }}
                >
                  <Plus className="w-4 h-4" />
                  <span>{isPlumber ? 'Nouveau client / Devis' : 'Nouveau client / RDV'}</span>
                </button>
              </div>

              <div className="bg-white rounded-2xl border border-slate-100 p-4">
                <div className="relative max-w-md">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={customerSearch}
                    onChange={(e) => setCustomerSearch(e.target.value)}
                    placeholder="Rechercher un client par nom, téléphone ou e-mail..."
                    className={`w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none ${isPlumber ? 'focus:border-[#008bd2]' : 'focus:border-[#ff5722]'}`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {allCustomers
                  .filter((c) => {
                    const q = customerSearch.toLowerCase().trim();
                    return (
                      !q ||
                      c.name.toLowerCase().includes(q) ||
                      c.email.toLowerCase().includes(q) ||
                      c.phone.toLowerCase().includes(q)
                    );
                  })
                  .map((c) => (
                    <div
                      key={c.key}
                      className="bg-white rounded-2xl border border-slate-100 p-4 shadow-xs space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className="w-10 h-10 rounded-xl font-black text-xs flex items-center justify-center shrink-0"
                            style={{ backgroundColor: softAccentBg, color: brandAccent }}
                          >
                            {c.name.slice(0, 2).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <div className="text-sm font-bold text-slate-900 truncate">{c.name}</div>
                            <div className="text-[11px] text-slate-400 truncate">
                              {c.phone || c.email || 'Coordonnées non précisées'}
                            </div>
                          </div>
                        </div>
                        <span className="text-xs font-black text-emerald-600 shrink-0">
                          {c.totalSpent} €
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-100">
                        <span>{c.visits} {isPlumber ? 'intervention' : 'visite'}{c.visits > 1 ? 's' : ''}</span>
                        <span>{isPlumber ? 'Dernier dossier' : 'Dernier RDV'} : {c.lastDate || '—'}</span>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          onOpenBookingDrawer({
                            date: selectedDate,
                            clientName: c.name,
                            clientEmail: c.email,
                            clientPhone: c.phone,
                            stylist: c.preferredStylist,
                            service: c.lastService
                          })
                        }
                        className={`w-full py-2 rounded-xl bg-slate-100 hover:text-white text-slate-800 text-xs font-bold transition-colors cursor-pointer ${isPlumber ? 'hover:bg-[#008bd2]' : 'hover:bg-[#ff5722]'}`}
                      >
                        + {isPlumber ? 'Planifier pour ce client' : 'Nouveau RDV pour ce client'}
                      </button>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* ====================================================== */}
          {/* VIEW 6: SERVICES CATALOG                               */}
          {/* ====================================================== */}
          {activeNav === 'services' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    {isPlumber ? `Services & Tarifs Plomberie (${services.length})` : `Prestations & Tarifs (${services.length})`}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {isPlumber
                      ? 'Modifiez vos services de plomberie/chauffage, tarifs indicatifs et photos synchronisés avec votre site.'
                      : 'Modifiez vos soins, tarifs et photos synchronisés avec votre site vitrine.'}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onOpenEditPricesModal}
                    className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 cursor-pointer"
                  >
                    Grille des tarifs
                  </button>
                  <button
                    type="button"
                    onClick={onOpenAddServiceModal}
                    className="px-4 py-2 rounded-xl text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer hover:brightness-95"
                    style={{ backgroundColor: ctaBg }}
                  >
                    <Plus className="w-4 h-4" />
                    <span>{isPlumber ? 'Nouveau service' : 'Nouvelle prestation'}</span>
                  </button>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-100 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={serviceSearch}
                    onChange={(e) => setServiceSearch(e.target.value)}
                    placeholder={isPlumber ? 'Rechercher un service...' : 'Rechercher une prestation...'}
                    className={`w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none ${isPlumber ? 'focus:border-[#008bd2]' : 'focus:border-[#ff5722]'}`}
                  />
                </div>
                <div className="flex flex-wrap gap-1.5 text-xs">
                  {serviceCategories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setServiceCategoryFilter(cat)}
                      className={`px-3 py-1.5 rounded-xl font-semibold cursor-pointer ${
                        serviceCategoryFilter === cat
                          ? 'text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                      style={serviceCategoryFilter === cat ? { backgroundColor: brandAccent } : undefined}
                    >
                      {cat === 'all' ? 'Toutes' : cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredServicesList.map((srv) => (
                  <div
                    key={srv.id}
                    className="bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-xs flex flex-col justify-between"
                  >
                    <div className="aspect-[16/9] bg-slate-100 relative overflow-hidden">
                      <img
                        src={srv.image_url || (isPlumber ? '/images/plombier/service-depannage.png' : '/images/services/coupe-femme.png')}
                        alt={srv.title}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute top-2.5 right-2.5 px-2.5 py-1 rounded-full bg-slate-900/85 text-white text-xs font-black">
                        {srv.price_starting_at || srv.price} €
                      </span>
                    </div>
                    <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="text-[10px] font-bold uppercase tracking-wider" style={{ color: brandAccent }}>
                          {srv.category_name} · {srv.duration}
                        </div>
                        <h3 className="text-sm font-bold text-slate-900 mt-0.5">{srv.title}</h3>
                        <p className="text-xs text-slate-500 line-clamp-2 mt-1">{srv.description}</p>
                      </div>
                      <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
                        <button
                          type="button"
                          onClick={() => onOpenEditService(srv)}
                          className="flex-1 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer"
                        >
                          Modifier
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteService(srv.id)}
                          className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 cursor-pointer"
                          title="Supprimer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ====================================================== */}
          {/* VIEW 7: TEAM MANAGEMENT                                */}
          {/* ====================================================== */}
          {activeNav === 'team' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    {isPlumber ? `Équipe & Techniciens (${teamMembers.length})` : `Équipe & Coiffeurs (${teamMembers.length})`}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {isPlumber
                      ? 'Gérez vos plombiers-chauffagistes, leurs spécialités et leur disponibilité.'
                      : 'Gérez vos collaborateurs, leurs spécialités et leur disponibilité.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onOpenAddMemberModal}
                  className="px-4 py-2 rounded-xl text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer hover:brightness-95"
                  style={{ backgroundColor: ctaBg }}
                >
                  <Plus className="w-4 h-4" />
                  <span>{isPlumber ? 'Ajouter un technicien' : 'Ajouter un coiffeur'}</span>
                </button>
              </div>

              <div className="bg-white rounded-2xl border border-slate-100 p-4">
                <div className="relative max-w-md">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={teamSearch}
                    onChange={(e) => setTeamSearch(e.target.value)}
                    placeholder={isPlumber ? 'Rechercher un technicien...' : 'Rechercher un membre...'}
                    className={`w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none ${isPlumber ? 'focus:border-[#008bd2]' : 'focus:border-[#ff5722]'}`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {teamMembers
                  .filter(
                    (m) =>
                      !teamSearch.trim() ||
                      (m.name || '').toLowerCase().includes(teamSearch.toLowerCase()) ||
                      (m.role || '').toLowerCase().includes(teamSearch.toLowerCase())
                  )
                  .map((m) => {
                    const isActive = m.is_active !== 0;
                    const sCol = getStaffColor(m.name, m.id);
                    return (
                      <div
                        key={m.id}
                        className="bg-white rounded-2xl border border-slate-100 p-4 shadow-xs space-y-3"
                      >
                        <div className="flex items-center gap-3">
                          <img
                            src={
                              m.avatar_url ||
                              'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=300&q=80'
                            }
                            alt={m.name}
                            className="w-12 h-12 rounded-full object-cover border-2 shrink-0"
                            style={{ borderColor: sCol.hex }}
                          />
                          <div className="min-w-0 flex-1">
                            <div className="text-sm font-bold text-slate-900 truncate">
                              {m.name}
                            </div>
                            <div className="text-xs font-semibold" style={{ color: sCol.hex }}>
                              {m.role}
                            </div>
                          </div>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              isActive
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-slate-100 text-slate-500'
                            }`}
                          >
                            {isActive ? 'Actif' : 'Pause'}
                          </span>
                        </div>

                        {m.bio && (
                          <p className="text-xs text-slate-500 line-clamp-2">{m.bio}</p>
                        )}

                        <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                          <button
                            type="button"
                            onClick={() => onOpenEditMember(m)}
                            className="flex-1 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer"
                          >
                            Modifier
                          </button>
                          <button
                            type="button"
                            onClick={() => onToggleMemberActive(m.id)}
                            className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer"
                            title={isActive ? 'Mettre en pause' : 'Activer'}
                          >
                            {isActive ? (
                              <UserX className="w-4 h-4" />
                            ) : (
                              <UserCheck className="w-4 h-4" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteMember(m.id)}
                            className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 cursor-pointer"
                            title="Supprimer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          )}

          {/* ====================================================== */}
          {/* VIEW 8: GALLERY MANAGEMENT                             */}
          {/* ====================================================== */}
          {activeNav === 'gallery' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    {isPlumber ? `Chantiers & Réalisations (${galleryItems.length})` : `Galerie Photos (${galleryItems.length})`}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {isPlumber
                      ? 'Ajoutez vos photos de chantiers et rénovations affichées sur votre page Réalisations.'
                      : 'Les 6 premières réalisations sont affichées directement sur votre site vitrine.'}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <label className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 flex items-center gap-1.5 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploadingGallery ? 'Import...' : 'Importer depuis PC'}</span>
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={onUploadGalleryPhoto}
                      disabled={uploadingGallery}
                      className="hidden"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={onOpenGalleryModal}
                    className="px-4 py-2 rounded-xl text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer hover:brightness-95"
                    style={{ backgroundColor: ctaBg }}
                  >
                    <Plus className="w-4 h-4" />
                    <span>{isPlumber ? 'Ajouter un chantier' : 'Nouvelle réalisation'}</span>
                  </button>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-100 p-4">
                <div className="relative max-w-md">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={gallerySearch}
                    onChange={(e) => setGallerySearch(e.target.value)}
                    placeholder="Rechercher une photo par titre ou catégorie..."
                    className={`w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none ${isPlumber ? 'focus:border-[#008bd2]' : 'focus:border-[#ff5722]'}`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {galleryItems
                  .filter(
                    (it) =>
                      !gallerySearch.trim() ||
                      (it.title || '').toLowerCase().includes(gallerySearch.toLowerCase()) ||
                      (it.category || '').toLowerCase().includes(gallerySearch.toLowerCase())
                  )
                  .map((item, idx) => (
                    <div
                      key={item.id || idx}
                      className="bg-white rounded-2xl border border-slate-100 p-3 shadow-xs space-y-2.5"
                    >
                      <div className="aspect-[16/10] rounded-xl overflow-hidden bg-slate-100 relative">
                        <img
                          src={item.image_url || item.imageUrl}
                          alt={item.title || 'Réalisation'}
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-slate-900/80 text-white text-[10px] font-bold">
                          #{idx + 1}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-slate-900 truncate">
                            {item.title}
                          </div>
                          <div className="text-[10px] font-semibold truncate" style={{ color: brandAccent }}>
                            {item.category}
                          </div>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => onMoveGalleryItem(idx, 'up')}
                            className="p-1 rounded-lg bg-slate-100 text-slate-600 disabled:opacity-30 cursor-pointer text-[10px]"
                            title="Monter"
                          >
                            ↑
                          </button>
                          <button
                            type="button"
                            disabled={idx === galleryItems.length - 1}
                            onClick={() => onMoveGalleryItem(idx, 'down')}
                            className="p-1 rounded-lg bg-slate-100 text-slate-600 disabled:opacity-30 cursor-pointer text-[10px]"
                            title="Descendre"
                          >
                            ↓
                          </button>
                          <button
                            type="button"
                            onClick={() => onOpenEditGalleryItem(item, idx)}
                            className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                            title="Modifier"
                          >
                            <Pencil className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteGalleryItem(idx)}
                            className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 cursor-pointer"
                            title="Supprimer"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Inline Appointment Quick Inspector Modal (when clicking an appointment in Day Schedule) */}
      {inspectedBooking && (
        <div
          onClick={() => setInspectedBooking(null)}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-md w-full p-5 shadow-2xl border border-slate-100 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  {inspectedBooking.client_name}
                </h3>
                <p className="text-xs text-slate-500">
                  {inspectedBooking.service_title} · {inspectedBooking.booking_date} à{' '}
                  {inspectedBooking.booking_time}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInspectedBooking(null)}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1.5 text-xs text-slate-600 bg-slate-50 p-3 rounded-xl">
              <div className="flex justify-between">
                <span>{isPlumber ? 'Technicien assigné :' : 'Coiffeur assigné :'}</span>
                <span className="font-bold text-slate-900">
                  {inspectedBooking.team_member_name || 'Équipe'}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Tarif :</span>
                <span className="font-black" style={{ color: brandAccent }}>
                  {Number(inspectedBooking.total_price || inspectedBooking.price || 45)} €
                </span>
              </div>
              {inspectedBooking.client_phone && (
                <div className="flex justify-between">
                  <span>Téléphone :</span>
                  <span className="font-semibold">{inspectedBooking.client_phone}</span>
                </div>
              )}
              {inspectedBooking.client_email && (
                <div className="flex justify-between">
                  <span>Email :</span>
                  <span className="font-semibold">{inspectedBooking.client_email}</span>
                </div>
              )}
              {inspectedBooking.notes && (
                <div className="pt-1 border-t border-slate-200 mt-1 text-slate-500 italic">
                  « {inspectedBooking.notes} »
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => {
                  onUpdateBookingStatus(inspectedBooking.id, 'CONFIRMED');
                  setInspectedBooking(null);
                }}
                className="py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold cursor-pointer"
              >
                ✓ Confirmer
              </button>
              <button
                type="button"
                onClick={() => {
                  onUpdateBookingStatus(inspectedBooking.id, 'COMPLETED');
                  setInspectedBooking(null);
                }}
                className="py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold cursor-pointer"
              >
                ★ Terminé
              </button>
              <button
                type="button"
                onClick={() => {
                  onUpdateBookingStatus(inspectedBooking.id, 'CANCELLED');
                  setInspectedBooking(null);
                }}
                className="py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-700 font-bold cursor-pointer"
              >
                {isPlumber ? 'Annuler l’intervention' : 'Annuler le RDV'}
              </button>
              <button
                type="button"
                onClick={() => {
                  const idToDelete = inspectedBooking.id;
                  setInspectedBooking(null);
                  onDeleteBooking(idToDelete);
                }}
                className="py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold cursor-pointer"
              >
                Supprimer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
