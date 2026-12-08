import { ClinicLanding } from "@/components/ClinicLanding";
import { getServices } from "@/lib/clinic-store";
import { getCalendarSyncStatus } from "@/lib/google-calendar";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const services = getServices(false);
  const syncStatus = await getCalendarSyncStatus();

  return (
    <ClinicLanding
      initialServices={services}
      calendarStatusLabel={syncStatus.label}
    />
  );
}
