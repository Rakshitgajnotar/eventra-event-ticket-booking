import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Compass, Home, Sparkles } from 'lucide-react';
import { Button } from '../components/ui/Button';

export function NotFoundPage() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-3xl flex-col items-center justify-center px-4 py-16 text-center">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card rounded-[2.25rem] p-10 sm:p-14 space-y-6 w-full bg-white"
      >
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-100 to-orange-100 border border-violet-200 text-violet-700">
          <Sparkles className="h-8 w-8" />
        </div>

        <div className="space-y-2">
          <p className="font-mono text-xs font-bold uppercase tracking-[0.25em] text-orange-600">
            Error 404
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-slate-900">
            Stage Not Found
          </h1>
          <p className="mx-auto max-w-md text-sm sm:text-base text-slate-600 leading-relaxed">
            The experience or route you are looking for doesn&apos;t exist or may have moved to a
            new venue.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link to="/">
            <Button size="lg">
              <Home className="h-4 w-4" />
              Back to Home
            </Button>
          </Link>
          <Link to="/events">
            <Button variant="secondary" size="lg">
              <Compass className="h-4 w-4" />
              Explore Events
            </Button>
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
