export const EVENT_CATEGORIES = [
  'Concert',
  'Conference',
  'Sports',
  'Theatre',
  'Festival',
  'Workshop',
];

export const FALLBACK_EVENT_IMAGE =
  'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1400&q=80';

export const formatCurrency = (amount) => {
  const num = Number(amount || 0);
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: num % 1 === 0 ? 0 : 2,
  }).format(num);
};

export const formatDate = (dateString, options = {}) => {
  if (!dateString) return 'TBA';
  const parsed = new Date(dateString);
  if (Number.isNaN(parsed.getTime())) return 'TBA';
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    ...options,
  });
};

export const formatShortDate = (dateString) => {
  if (!dateString) return { month: 'TBA', day: '--' };
  const parsed = new Date(dateString);
  if (Number.isNaN(parsed.getTime())) return { month: 'TBA', day: '--' };
  return {
    month: parsed.toLocaleDateString('en-US', { month: 'short' }).toUpperCase(),
    day: parsed.toLocaleDateString('en-US', { day: '2-digit' }),
  };
};

export const formatTime = (timeStr) => {
  if (!timeStr) return 'TBA';
  const match = String(timeStr).trim().match(/^(\d{1,2}):(\d{2})(?:\s*(AM|PM))?$/i);
  if (!match) return timeStr;
  let hours = parseInt(match[1], 10);
  const minutes = match[2];
  if (match[3]) return `${hours}:${minutes} ${match[3].toUpperCase()}`;
  const meridiem = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  return `${hours}:${minutes} ${meridiem}`;
};

export const isEventPast = (event) => {
  if (!event?.date) return false;
  const dateObj = new Date(event.date);
  if (Number.isNaN(dateObj.getTime())) return false;
  if (event.time) {
    const match = String(event.time).trim().match(/^(\d{1,2}):(\d{2})(?:\s*(AM|PM))?$/i);
    if (match) {
      let hours = parseInt(match[1], 10);
      const minutes = parseInt(match[2], 10);
      const meridiem = match[3]?.toUpperCase();
      if (meridiem === 'PM' && hours < 12) hours += 12;
      if (meridiem === 'AM' && hours === 12) hours = 0;
      dateObj.setHours(hours, minutes, 0, 0);
      return dateObj < new Date();
    }
  }
  dateObj.setHours(23, 59, 59, 999);
  return dateObj < new Date();
};

export const isEventSoldOut = (event) => {
  return Number(event?.availableSeats ?? 0) <= 0;
};

export const getCategoryStyle = (category) => {
  const styles = {
    Concert: {
      badge: 'bg-violet-50 text-violet-700 border-violet-200',
      overlayBadge: 'bg-violet-600/90 text-white border-violet-400/40',
      glow: 'from-violet-500/15 to-fuchsia-500/10',
      accent: '#7C3AED',
    },
    Conference: {
      badge: 'bg-sky-50 text-sky-700 border-sky-200',
      overlayBadge: 'bg-sky-600/90 text-white border-sky-400/40',
      glow: 'from-sky-500/15 to-indigo-500/10',
      accent: '#0284C7',
    },
    Sports: {
      badge: 'bg-orange-50 text-orange-700 border-orange-200',
      overlayBadge: 'bg-orange-600/90 text-white border-orange-400/40',
      glow: 'from-orange-500/15 to-amber-500/10',
      accent: '#EA580C',
    },
    Theatre: {
      badge: 'bg-rose-50 text-rose-700 border-rose-200',
      overlayBadge: 'bg-rose-600/90 text-white border-rose-400/40',
      glow: 'from-rose-500/15 to-purple-500/10',
      accent: '#E11D48',
    },
    Festival: {
      badge: 'bg-amber-50 text-amber-800 border-amber-200',
      overlayBadge: 'bg-amber-600/90 text-white border-amber-400/40',
      glow: 'from-amber-500/15 to-orange-500/10',
      accent: '#D97706',
    },
    Workshop: {
      badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      overlayBadge: 'bg-emerald-600/90 text-white border-emerald-400/40',
      glow: 'from-emerald-500/15 to-teal-500/10',
      accent: '#059669',
    },
  };
  return (
    styles[category] || {
      badge: 'bg-slate-100 text-slate-700 border-slate-200',
      overlayBadge: 'bg-slate-800/85 text-white border-white/20',
      glow: 'from-violet-500/15 to-orange-500/10',
      accent: '#7C3AED',
    }
  );
};
