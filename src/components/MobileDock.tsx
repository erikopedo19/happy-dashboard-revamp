import { useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Calendar, CalendarPlus, ChevronRight, BarChart3, Settings, MoreHorizontal, Globe, UserCheck, Briefcase, Users, Scissors, Megaphone, X, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform, type MotionValue } from 'framer-motion';
import { useRef, useState } from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { Dialog, DialogPortal, DialogOverlay, DialogTitle, DialogClose } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { haptic } from '@/lib/haptics';
import { createPortal } from 'react-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { GlassDock, type DockItem } from '@/components/GlassDock';
import { useOrganization } from '@/hooks/use-organization';
import { canAccessPage, isRestrictedMember } from '@/lib/pageAccess';
import { prefetchRouteData } from '@/lib/prefetch';

interface MoreItem {
  label: string;
  icon: LucideIcon;
  path: string;
  isNew?: boolean;
}

const mainItems: DockItem[] = [
  { label: 'Admin', icon: LayoutDashboard, to: '/admin', color: '#FF2D46' },
  { label: 'Agenda', icon: Calendar, to: '/agenda', color: '#0A84FF' },
  { label: 'Reports', icon: BarChart3, to: '/reports', color: '#AF52DE' },
  { label: 'Settings', icon: Settings, to: '/settings', color: '#32ADE6' },
];

const moreItems: MoreItem[] = [
  { label: 'Services', icon: Scissors, path: '/services' },
  { label: 'Customers', icon: Users, path: '/customers' },
  { label: 'Booking', icon: Globe, path: '/booking-page' },
  { label: 'Stylists', icon: UserCheck, path: '/stylists' },
  { label: 'Teams', icon: Briefcase, path: '/teams' },
  { label: 'Rent & Staff', icon: Megaphone, path: '/aggelies/manage', isNew: true },
];

const FAR = -9999;
const REACH = 130; // px around the finger or cursor that icons react to

/** One launcher icon: springs up on open, swells near the pointer like the Mac dock, label fades up. */
const LauncherIcon = ({ item, index, active, pointerX, pointerY, still, onPress, onOpen }: {
  item: MoreItem; index: number; active: boolean;
  pointerX: MotionValue<number>; pointerY: MotionValue<number>; still: boolean;
  onPress: () => void; onOpen: () => void;
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const Icon = item.icon;
  const near = useTransform([pointerX, pointerY], ([x, y]: number[]) => {
    const box = ref.current?.getBoundingClientRect();
    if (still || !box || x === FAR) return 0;
    const distance = Math.hypot(x - (box.left + box.width / 2), y - (box.top + box.height / 2));
    return Math.max(0, 1 - distance / REACH);
  });
  const swell = useSpring(useTransform(near, [0, 1], [1, 1.28]), { stiffness: 420, damping: 26, mass: 0.5 });
  const lift = useSpring(useTransform(near, [0, 1], [0, -6]), { stiffness: 420, damping: 26, mass: 0.5 });
  const delay = still ? 0 : 0.06 + index * 0.04;

  return (
    <div ref={ref}>
      <Button variant="ghost"
        aria-current={active ? 'page' : undefined}
        onPointerDown={onPress}
        onClick={onOpen}
        className="h-auto min-h-24 w-full flex-col gap-2 rounded-2xl px-1 py-2 tracking-normal hover:bg-transparent">
        <motion.span
          initial={still ? false : { opacity: 0, y: 26, scale: 0.5 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={still ? { duration: 0 } : { type: 'spring', stiffness: 380, damping: 22, delay }}>
          <motion.span style={{ scale: swell, y: lift, transformOrigin: '50% 100%' }}
            className={cn('grid h-14 w-14 place-items-center rounded-2xl border', active ? 'border-primary/30 bg-primary/10 text-primary' : 'border-border bg-muted text-foreground')}>
            <Icon className="!h-6 !w-6" />
          </motion.span>
        </motion.span>
        <motion.span
          initial={still ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={still ? { duration: 0 } : { duration: 0.28, ease: 'easeOut', delay: delay + 0.12 }}
          className="w-full whitespace-normal text-center text-xs leading-4">{item.label}</motion.span>
      </Button>
    </div>
  );
};

const MoreOverlay = ({ open, onClose, items, showBooking }: { open: boolean; onClose: () => void; items: MoreItem[]; showBooking: boolean }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const reduceMotion = useReducedMotion();
  const pointerX = useMotionValue(FAR);
  const pointerY = useMotionValue(FAR);
  const track = (e: React.PointerEvent) => { pointerX.set(e.clientX); pointerY.set(e.clientY); };
  const release = () => { pointerX.set(FAR); pointerY.set(FAR); };

  return (
    <Dialog open={open} onOpenChange={(value) => { if (!value) onClose(); }}>
      <DialogPortal>
        <DialogOverlay className="z-[100] bg-background/70 backdrop-blur-md" />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          className="phone-launcher fixed inset-x-3 bottom-3 z-[101] mx-auto max-h-[85dvh] max-w-md overflow-y-auto overscroll-contain rounded-3xl border border-border bg-card p-5 text-card-foreground shadow-lg outline-none"
        >
          <div aria-hidden className="mx-auto mb-5 h-1 w-9 rounded-full bg-muted-foreground/30" />
          <div className="mb-6 flex items-center justify-between">
            <DialogTitle asChild>
              <motion.h2 className="text-2xl font-semibold tracking-normal"
                initial={reduceMotion ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                transition={{ duration: reduceMotion ? 0 : 0.28, ease: 'easeOut' }}>Your workspace</motion.h2>
            </DialogTitle>
            <DialogClose asChild>
              <Button variant="ghost" size="icon" aria-label="Close menu" className="rounded-full bg-muted"><X /></Button>
            </DialogClose>
          </div>
          <div
            className="grid touch-pan-y grid-cols-3 gap-x-3 gap-y-5"
            onPointerDown={track} onPointerMove={track}
            onPointerUp={release} onPointerLeave={release} onPointerCancel={release}
          >
            {items.map((item, i) => {
              const active = location.pathname === item.path || location.pathname.startsWith(item.path + '/');
              return (
                <LauncherIcon key={item.path} item={item} index={i} active={active}
                  pointerX={pointerX} pointerY={pointerY} still={!!reduceMotion}
                  onPress={() => prefetchRouteData(queryClient, item.path, user?.id)}
                  onOpen={() => { haptic('selection'); onClose(); navigate(item.path); }} />
              );
            })}
          </div>
          {showBooking && <div className="mt-6 border-t border-border pt-4">
            <Button variant="ghost" className="h-12 w-full justify-between rounded-xl bg-muted px-4 tracking-normal"
              onClick={() => { haptic('light'); onClose(); navigate('/agenda'); }}>
              <span className="flex items-center gap-2"><CalendarPlus className="text-primary" />New booking</span>
              <ChevronRight className="text-muted-foreground" />
            </Button>
          </div>}
        </DialogPrimitive.Content>
      </DialogPortal>
    </Dialog>
  );
};

export const MobileDock = () => null;

export const MobileDockInner = () => {
  const location = useLocation();
  const [moreOpen, setMoreOpen] = useState(false);
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { membership } = useOrganization();
  const allowedPages = isRestrictedMember(membership?.role, membership?.allowed_pages) ? membership?.allowed_pages : null;

  const { data: services = [] } = useQuery({
    queryKey: ['dock-services', user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await (supabase as any)
        .from('services')
        .select('id')
        .eq('user_id', user.id)
        .is('deleted_at', null);
      if (error) throw error;
      return data || [];
    },
    enabled: !!user,
  });

  const visibleMoreItems = allowedPages ? moreItems.filter((i) => canAccessPage(allowedPages, i.path)) : moreItems;
  const visibleMainItems = allowedPages ? mainItems.filter((i) => !i.to || canAccessPage(allowedPages, i.to)) : mainItems;

  const glassItems: DockItem[] = [
    ...visibleMainItems.map((item) => ({
      ...item,
      prefetch: () => { if (item.to) prefetchRouteData(queryClient, item.to, user?.id); },
    })),
    { label: 'More', icon: MoreHorizontal, onClick: () => setMoreOpen(true), color: '#FF2D46' },
  ];

  const moreActive = visibleMoreItems.some(
    (item) => location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path + '/'))
  );

  const mainIndex = visibleMainItems.findIndex((item) => {
    if (!item.to) return false;
    return location.pathname === item.to || (item.to !== '/admin' && location.pathname.startsWith(item.to + '/'));
  });

  const activeIndex = moreActive || moreOpen ? glassItems.length - 1 : mainIndex >= 0 ? mainIndex : 0;

  return createPortal(
    <>
      <MoreOverlay key={location.pathname} open={moreOpen} onClose={() => setMoreOpen(false)} items={visibleMoreItems} showBooking={!allowedPages || canAccessPage(allowedPages, "/agenda")} />
      <GlassDock items={glassItems} activeIndex={activeIndex} />
    </>,
    document.body,
  );
};
