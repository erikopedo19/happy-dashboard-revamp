import type { ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { addMinutes, format, formatDistanceToNow, isBefore } from "date-fns";
import {
  Banknote,
  Clock3,
  History,
  Phone,
  Scissors,
  UserRound,
} from "lucide-react";
import { BottomSheet } from "@/components/arc/bottom-sheet/bottom-sheet";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

export type SlotSheetAppointment = {
  id: string;
  appointment_date: string;
  appointment_time: string;
  status: string;
  price?: number | null;
  totalDurationMinutes?: number | null;
  customer: { id: string; name: string; phone?: string; email?: string };
  service: { id: string; name: string; duration: number; color?: string };
};

const startOf = (apt: Pick<SlotSheetAppointment, "appointment_date" | "appointment_time">) => {
  const [h, m] = String(apt.appointment_time).split(":").map(Number);
  const d = new Date(`${apt.appointment_date}T00:00:00`);
  d.setHours(h || 0, m || 0, 0, 0);
  return d;
};

function Row({ icon: Icon, label, children }: {
  icon: typeof Clock3;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex items-center gap-3 py-2.5">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-black/[0.05] text-gray-500 dark:bg-white/[0.07] dark:text-zinc-400">
        <Icon className="h-4 w-4" />
      </span>
      <span className="w-16 shrink-0 text-[12px] font-medium uppercase tracking-wide text-gray-400 dark:text-zinc-500">
        {label}
      </span>
      <span className="min-w-0 flex-1 truncate text-[14px] font-semibold text-gray-900 dark:text-zinc-100">
        {children}
      </span>
    </div>
  );
}

export function AppointmentSlotSheet({
  appointment,
  open,
  onOpenChange,
}: {
  appointment: SlotSheetAppointment | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { user } = useAuth();
  const customerId = appointment?.customer?.id;

  const { data: stylistName } = useQuery({
    queryKey: ["appointment-stylist", appointment?.id],
    enabled: open && !!appointment?.id,
    queryFn: async () => {
      const { data } = await supabase
        .from("appointments")
        .select("stylist:stylists(name)")
        .eq("id", appointment!.id)
        .maybeSingle();
      return (data?.stylist as { name: string } | null)?.name ?? null;
    },
  });

  // One cheap count instead of loading the client's whole booking history.
  const { data: visits } = useQuery({
    queryKey: ["appointment-client-visits", user?.id, customerId],
    enabled: open && !!user?.id && !!customerId,
    staleTime: 60_000,
    queryFn: async () => {
      const { count } = await supabase
        .from("appointments")
        .select("id", { count: "exact", head: true })
        .eq("user_id", user!.id)
        .eq("customer_id", customerId!)
        .neq("status", "cancelled");
      return count ?? 0;
    },
  });

  if (!appointment) return null;

  const start = startOf(appointment);
  const duration = appointment.totalDurationMinutes || appointment.service.duration || 30;
  const end = addMinutes(start, duration);
  const accent = appointment.service.color || "#22c55e";

  return (
    <BottomSheet
      open={open}
      onOpenChange={onOpenChange}
      title={appointment.customer.name}
      description={format(start, "EEEE, MMM d, yyyy")}
      detents={[0.56, 0.92]}
      closeLabel="Close"
    >
      {/* Summary — visible at the peek detent */}
      <div className="mb-2 flex items-center justify-between rounded-2xl bg-black/[0.03] px-4 py-3 dark:bg-white/[0.05]">
        <div className="flex items-center gap-2.5">
          <Clock3 className="h-4 w-4 text-gray-500 dark:text-zinc-400" />
          <div>
            <span className="block text-[17px] font-bold tabular-nums leading-5 text-gray-900 dark:text-white">
              {format(start, "HH:mm")} – {format(end, "HH:mm")}
            </span>
            <span
              className={cn(
                "block text-[11px] font-medium leading-4",
                isBefore(start, new Date())
                  ? "text-gray-400 dark:text-zinc-500"
                  : "text-emerald-600 dark:text-emerald-400",
              )}
            >
              {isBefore(start, new Date()) ? "Past" : "Future"} · {formatDistanceToNow(start, { addSuffix: true })}
            </span>
          </div>
        </div>
        <span
          className={cn(
            "rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize",
            appointment.status === "cancelled"
              ? "bg-black/[0.06] text-gray-500 dark:bg-white/[0.08] dark:text-zinc-400"
              : appointment.status === "completed"
                ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                : "bg-black/[0.06] text-gray-600 dark:bg-white/[0.08] dark:text-zinc-300",
          )}
        >
          {appointment.status}
        </span>
      </div>

      <div className="divide-y divide-black/[0.05] dark:divide-white/[0.06]">
        <Row icon={Scissors} label="Service">
          <span className="inline-flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: accent }}
            />
            {appointment.service.name}
            <span className="font-normal text-gray-400 dark:text-zinc-500">· {duration}m</span>
          </span>
        </Row>
        <Row icon={UserRound} label="Stylist">
          {stylistName ?? "Any stylist"}
        </Row>
        {appointment.price != null && (
          <Row icon={Banknote} label="Price">
            ${appointment.price}
          </Row>
        )}
        {visits != null && visits > 0 && (
          <Row icon={History} label="Visits">
            {visits} {visits === 1 ? "booking" : "bookings"}
          </Row>
        )}
        {appointment.customer.phone && (
          <Row icon={Phone} label="Phone">
            <a href={`tel:${appointment.customer.phone}`} className="underline-offset-2 hover:underline">
              {appointment.customer.phone}
            </a>
          </Row>
        )}
      </div>
    </BottomSheet>
  );
}
