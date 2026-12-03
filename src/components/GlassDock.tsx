"use client";

import { useEffect, useRef, useState, type ComponentType } from "react";
import { useNavigate } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { haptic } from "@/lib/haptics";

export interface DockItem {
  label: string;
  icon: ComponentType<{ className?: string; size?: number | string; style?: React.CSSProperties }>;
  to?: string;
  onClick?: () => void;
  prefetch?: () => void;
  color?: string;
}

interface GlassDockProps {
  items: DockItem[];
  activeIndex: number;
  className?: string;
  trailing?: DockItem;
  trailingActive?: boolean;
}

// Existing callers supply icon colors; resolve them to theme-aware roles.
const iconTone = (color?: string) => {
  switch (color?.toUpperCase()) {
    case "#0A84FF": case "#32ADE6": return "text-phone-blue";
    case "#30D158": return "text-success";
    case "#FF9F0A": return "text-warning";
    case "#AF52DE": return "text-phone-violet";
    default: return "text-primary";
  }
};

export const GlassDock = ({ items, activeIndex, className, trailing, trailingActive }: GlassDockProps) => {
  const [compact, setCompact] = useState(false);
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();
  const lastY = useRef(new WeakMap<object, number>());
  const idleTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    const onScroll = (event: Event) => {
      const target = event.target;
      if (!target || typeof target !== "object") return;
      const y = target === document || target === document.documentElement || target === document.body
        ? window.scrollY : (target as HTMLElement).scrollTop ?? 0;
      const previous = lastY.current.get(target) ?? y;
      lastY.current.set(target, y);
      window.clearTimeout(idleTimer.current);
      if (y - previous > 8 && y > 64) setCompact(true);
      else if (y - previous < -4 || y <= 24) setCompact(false);
      idleTimer.current = window.setTimeout(() => setCompact(false), 2200);
    };
    document.addEventListener("scroll", onScroll, { capture: true, passive: true });
    return () => {
      document.removeEventListener("scroll", onScroll, true);
      window.clearTimeout(idleTimer.current);
    };
  }, []);

  const activate = (item: DockItem) => {
    haptic("selection");
    if (item.to) navigate(item.to);
    item.onClick?.();
  };
  const TrailingIcon = trailing?.icon;

  return (
    <nav aria-label="Main navigation" data-glass-dock
      className={cn("phone-dock fixed inset-x-0 bottom-0 z-50 pointer-events-none px-3 [body.stories-open_&]:opacity-0 [body.stories-open_&]:pointer-events-none", className)}>
      <motion.div layout={!reduceMotion}
        transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 34 }}
        className={cn("mx-auto flex w-full items-stretch justify-center gap-2.5", compact ? "max-w-[380px]" : "max-w-[400px]")}>
        <div className={cn("phone-dock-surface pointer-events-auto relative isolate flex min-w-0 flex-1 items-center justify-around rounded-full border border-border/70 px-2", compact ? "py-1" : "py-1.5")}>
          {items.map((item, index) => {
            const Icon = item.icon;
            const active = activeIndex === index;
            return (
              <Button key={item.label} variant="ghost" aria-label={item.label}
                aria-current={active && item.to ? "page" : undefined}
                onClick={() => activate(item)}
                onPointerDown={() => item.prefetch?.()} onPointerEnter={() => item.prefetch?.()}
                className="relative h-[52px] min-h-11 min-w-11 flex-1 flex-col gap-1 rounded-full px-0.5 py-1 text-foreground hover:bg-muted/60 tracking-normal">
                {active && <motion.span layoutId="phone-dock-selection"
                  transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 450, damping: 36 }}
                  className="absolute inset-0 rounded-full border border-border/60 bg-muted" />}
                <motion.span className={cn("relative z-10", active ? iconTone(item.color) : "text-muted-foreground")}
                  animate={{ y: active && !reduceMotion ? -1 : 0 }}>
                  <Icon className="!h-5 !w-5" />
                </motion.span>
                <span className={cn("relative z-10 block w-full truncate text-center text-[10px] leading-3", active ? "font-semibold text-foreground" : "font-medium text-muted-foreground")}>{item.label}</span>
              </Button>
            );
          })}
        </div>
        {trailing && TrailingIcon && <Button variant="ghost" size="icon" aria-label={trailing.label}
          onClick={() => activate(trailing)} onPointerDown={() => trailing.prefetch?.()}
          className={cn("phone-dock-surface pointer-events-auto h-[66px] w-[66px] shrink-0 rounded-full border border-border/70", trailingActive ? iconTone(trailing.color) : "text-foreground")}>
          <TrailingIcon className="!h-6 !w-6" />
        </Button>}
      </motion.div>
    </nav>
  );
};
