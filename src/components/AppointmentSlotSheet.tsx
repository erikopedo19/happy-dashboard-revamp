import { useRef, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { addMinutes, format, formatDistanceToNow, isBefore } from "date-fns";
import {
  Banknote,
  Clock3,
  Phone,
  Scissors,
  UserRound,
} from "lucide-react";
import { BottomSheet } from "@/components/arc/bottom-sheet/bottom-sheet";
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
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
        <Icon className="h-4 w-4" />
      </span>
      <span className="w-16 shrink-0 text-[12px] font-medium uppercase tracking-wide text-muted-foreground">
        {label}
      </span>
      <span className="min-w-0 flex-1 break-words text-[14px] font-semibold text-foreground">
        {children}
      </span>
    </div>
  );
}

export function AppointmentSlotSheet({
  appointment: currentAppointment,
  open,
  onOpenChange,
}: {
  appointment: SlotSheetAppointment | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  // Keep the last visible appointment until the closing animation finishes.
  const lastAppointment = useRef(currentAppointment);
  if (currentAppointment) lastAppointment.current = currentAppointment;
  const appointment = currentAppointment ?? lastAppointment.current;

  const { data: stylistName } = useQuery({
    queryKey: ["appointment-stylist", appointment?.id],
    enabled: open && !!appointment?.id,
    staleTime: 60_000,
    queryFn: async () => {
      if (!appointment) return null;
      const { data } = await supabase
        .from("appointments")
        .select("stylist:stylists(name)")
        .eq("id", appointment.id)
        .maybeSingle();
      return (data?.stylist as { name: string } | null)?.name ?? null;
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
      <div className="mb-2 flex items-center justify-between rounded-2xl bg-muted/50 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <Clock3 className="h-4 w-4 text-muted-foreground" />
          <div>
            <span className="block text-[17px] font-bold tabular-nums leading-5 text-foreground">
              {format(start, "HH:mm")} – {format(end, "HH:mm")}
            </span>
            <span
              className={cn(
                "block text-[11px] font-medium leading-4",
                isBefore(start, new Date())
                  ? "text-muted-foreground"
                  : "text-success",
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
              ? "bg-muted text-muted-foreground"
              : appointment.status === "completed"
                ? "bg-success/15 text-success"
                : "bg-muted text-muted-foreground",
          )}
        >
          {appointment.status}
        </span>
      </div>

      <div className="divide-y divide-border">
        <Row icon={Scissors} label="Service">
          <span className="inline-flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: accent }}
            />
            {appointment.service.name}
            <span className="font-normal text-muted-foreground">· {duration}m</span>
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
