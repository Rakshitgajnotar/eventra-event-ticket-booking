import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Sparkles,
  Music2,
  Cpu,
  Trophy,
  Drama,
  PartyPopper,
  Wrench,
  ArrowRight,
  Calendar,
  MapPin,
  Mail,
  Flame,
  Clock,
  ShieldCheck,
} from 'lucide-react';
import { eventService } from '../services/eventService';
import { SearchBar } from '../components/SearchBar';
import { CategoryCard } from '../components/CategoryCard';
import { FeaturedEventCard } from '../components/FeaturedEventCard';
import { EventCard } from '../components/EventCard';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useToast } from '../hooks/useToast';
import { FALLBACK_EVENT_IMAGE, formatCurrency, formatDate } from '../utils/formatters';

const categoryMeta = [
  { name: 'Concert', subtitle: 'Arena tours & symphonies', icon: Music2 },
  { name: 'Conference', subtitle: 'Tech & leadership summits', icon: Cpu },
  { name: 'Sports', subtitle: 'Finals & night circuits', icon: Trophy },
  { name: 'Theatre', subtitle: 'Opera, drama & galas', icon: Drama },
  { name: 'Festival', subtitle: 'Multi-stage arts & sound', icon: PartyPopper },
  { name: 'Workshop', subtitle: 'Intensive masterclasses', icon: Wrench },
];

export function HomePage() {
  const navigate = useNavigate();
  const toast = useToast();
  const [featuredEvents, setFeaturedEvents] = useState([]);
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [popularEvents, setPopularEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newsletterEmail, setNewsletterEmail] = useState('');

  useEffect(() => {
    let active = true;
    const loadHomeData = async () => {
      try {
        const [featuredRes, upcomingRes, popularRes] = await Promise.all([
          eventService.getEvents({ featured: 'true', limit: 4 }),
          eventService.getEvents({ upcoming: 'true', sort: 'date_asc', limit: 6 }),
          eventService.getEvents({ upcoming: 'true', sort: 'popular', limit: 3 }),
        ]);
        if (!active) return;
        setFeaturedEvents(featuredRes.events || []);
        setUpcomingEvents(upcomingRes.events || []);
        setPopularEvents(popularRes.events || []);
      } catch (err) {
        if (active) {
          toast.error('Unable to load events', err.message);
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    loadHomeData();
    return () => {
      active = false;
    };
  }, [toast]);

  const handleSearch = ({ search, category }) => {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (category) params.set('category', category);
    navigate(`/events?${params.toString()}`);
  };

  const handleNewsletterSubmit = (e) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    toast.success(
      'You are on the list!',
      `Weekly curated drops will be sent to ${newsletterEmail.trim()}.`
    );
    setNewsletterEmail('');
  };

  const heroSpotlight = featuredEvents[0] || upcomingEvents[0];

  return (
    <div className="space-y-24 pb-20">
      {/* Hero Section */}
      <section className="relative pt-10 sm:pt-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="lg:col-span-7 space-y-7"
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-violet-200 bg-violet-50 px-4 py-1.5 text-xs font-semibold text-violet-700">
                <Sparkles className="h-3.5 w-3.5 text-orange-500" />
                Curated Global Live Experiences • 2027 Season
              </div>

              <h1 className="font-display text-4xl font-extrabold tracking-tight text-slate-900 sm:text-6xl lg:text-[4rem] lg:leading-[1.06]">
                Discover Experiences{' '}
                <span className="text-gradient">Worth Remembering.</span>
              </h1>

              <p className="max-w-xl text-base sm:text-lg leading-relaxed text-slate-600">
                From sold-out symphonic arenas and visionary engineering summits to championship
                finals — reserve verified seats in seconds with zero friction.
              </p>

              <div className="pt-1">
                <SearchBar onSearch={handleSearch} />
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-2 text-xs font-medium text-slate-600">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  Live Seat Inventory
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-violet-600" />
                  Instant Digital Passes
                </div>
                <div className="flex items-center gap-2">
                  <Flame className="h-4 w-4 text-orange-500" />
                  14+ Curated Premieres
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="lg:col-span-5"
            >
              {heroSpotlight ? (
                <Link
                  to={`/events/${heroSpotlight._id}`}
                  className="group relative block overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-2xl"
                >
                  <div className="aspect-[4/4.6] overflow-hidden">
                    <img
                      src={heroSpotlight.image || FALLBACK_EVENT_IMAGE}
                      alt={heroSpotlight.name}
                      onError={(e) => {
                        e.currentTarget.src = FALLBACK_EVENT_IMAGE;
                      }}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/30 to-transparent" />
                  <div className="absolute top-5 left-5 right-5 flex items-center justify-between">
                    <span className="rounded-full bg-white/95 px-3.5 py-1 text-xs font-semibold text-slate-900 shadow-sm">
                      {heroSpotlight.category}
                    </span>
                    <span className="rounded-full bg-gradient-to-r from-violet-600 to-orange-500 px-3.5 py-1 text-xs font-bold text-white shadow-glow">
                      {formatCurrency(heroSpotlight.price)}
                    </span>
                  </div>
                  <div className="absolute bottom-0 inset-x-0 p-6 sm:p-7">
                    <p className="text-xs font-bold uppercase tracking-widest text-orange-400">
                      Headlining Spotlight
                    </p>
                    <h2 className="mt-1.5 font-display text-2xl font-extrabold text-white leading-snug">
                      {heroSpotlight.name}
                    </h2>
                    <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-200">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-violet-300" />
                        {formatDate(heroSpotlight.date)}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-orange-300" />
                        {heroSpotlight.venue}
                      </span>
                    </div>
                  </div>
                </Link>
              ) : (
                <div className="aspect-[4/4.5] rounded-[2rem] border border-slate-200 bg-slate-200/60 animate-pulse" />
              )}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Trending Categories */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-violet-600">
              Browse by Vibe
            </p>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-slate-900">
              Trending Categories
            </h2>
          </div>
          <Link
            to="/events"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-700 hover:text-violet-700 transition-colors"
          >
            Explore full catalog
            <ArrowRight className="h-4 w-4 text-orange-500" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {categoryMeta.map((cat) => (
            <CategoryCard
              key={cat.name}
              name={cat.name}
              subtitle={cat.subtitle}
              icon={cat.icon}
              onClick={() => navigate(`/events?category=${encodeURIComponent(cat.name)}`)}
            />
          ))}
        </div>
      </section>

      {/* Featured Events */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange-600">
              Editorial Picks
            </p>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-slate-900">
              Featured Experiences
            </h2>
          </div>
        </div>

        {loading ? (
          <LoadingSkeleton count={3} />
        ) : (
          <div className="space-y-8">
            {featuredEvents[0] && <FeaturedEventCard event={featuredEvents[0]} />}
            {featuredEvents.length > 1 && (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
                {featuredEvents.slice(1, 4).map((event) => (
                  <EventCard key={event._id} event={event} />
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Upcoming Events */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-violet-600">
              <Clock className="h-3.5 w-3.5" />
              On the Calendar
            </p>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-slate-900">
              Upcoming Events
            </h2>
          </div>
          <Link to="/events?sort=date_asc">
            <Button variant="secondary" size="sm">
              View All Upcoming
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        {loading ? (
          <LoadingSkeleton count={6} />
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {upcomingEvents.map((event) => (
              <EventCard key={event._id} event={event} />
            ))}
          </div>
        )}
      </section>

      {/* Popular Events */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-orange-600">
              <Flame className="h-3.5 w-3.5" />
              Selling Fast
            </p>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-slate-900">
              Popular Right Now
            </h2>
          </div>
          <Link to="/events?sort=popular">
            <Button variant="outline" size="sm">
              See Trending
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        {loading ? (
          <LoadingSkeleton count={3} />
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {popularEvents.map((event) => (
              <EventCard key={event._id} event={event} />
            ))}
          </div>
        )}
      </section>

      {/* Promotional Banner */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[2.25rem] border border-violet-200 bg-gradient-to-br from-violet-50 via-white to-orange-50 p-8 sm:p-14 shadow-glass">
          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-orange-400/20 blur-[90px]" />
          <div className="pointer-events-none absolute -left-24 -bottom-24 h-72 w-72 rounded-full bg-violet-400/20 blur-[90px]" />

          <div className="relative z-10 flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl space-y-4">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-200 bg-orange-100 px-3.5 py-1 text-xs font-bold text-orange-700">
                EVENTRA Priority Pass
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 leading-tight">
                Lock Front-Row Access Before General Release.
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Create your free EVENTRA member account to manage passes, track seat availability in
                real time, and enjoy hassle-free cancellations up to event start.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link to="/events">
                <Button size="lg">
                  Explore Catalog
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link to="/register">
                <Button variant="secondary" size="lg">
                  Join Free
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="glass-card rounded-[2rem] p-8 sm:p-12 text-center bg-white">
          <div className="mx-auto max-w-xl space-y-4">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-50 border border-violet-200 text-violet-600">
              <Mail className="h-5 w-5" />
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
              Never Miss an Iconic Night
            </h2>
            <p className="text-sm text-slate-600">
              Receive weekly curated event drops, early-bird presales, and VIP venue releases.
            </p>
            <form
              onSubmit={handleNewsletterSubmit}
              className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center"
            >
              <Input
                type="email"
                required
                placeholder="you@domain.com"
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                className="h-12 flex-1"
              />
              <Button type="submit" size="lg" className="shrink-0">
                Subscribe
              </Button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
