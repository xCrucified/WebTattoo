import { prisma } from "@/lib/prisma";
import { AdminDashboard } from "../components/admin/admin-dashboard";
import type { AdminBooking } from "../components/admin/bookings-panel";
import type { AdminImage } from "../components/admin/gallery-panel";
import type { BookingStatus } from "@/lib/booking";

// Always read the latest bookings and images from the database.
export const dynamic = "force-dynamic";

export default async function AdminPage() {
  // Past bookings older than 60 days are left out to keep the list short.
  const since = new Date();
  since.setUTCHours(0, 0, 0, 0);
  since.setUTCDate(since.getUTCDate() - 60);

  const [bookings, images] = await Promise.all([
    prisma.booking.findMany({ where: { date: { gte: since } }, orderBy: [{ date: "asc" }, { createdAt: "asc" }] }),
    // Same order as the website: newest first.
    prisma.galleryImage.findMany({ orderBy: { createdAt: "desc" } }),
  ]);

  const adminBookings: AdminBooking[] = bookings.map((b) => ({
    id: b.id,
    date: b.date.toISOString().slice(0, 10),
    timeSlot: b.timeSlot,
    name: b.name,
    contact: b.contact,
    idea: b.idea,
    placement: b.placement,
    size: b.size,
    status: b.status as BookingStatus,
    createdAt: b.createdAt.toISOString(),
  }));

  const adminImages: AdminImage[] = images.map((i) => ({
    id: i.id,
    imageUrl: i.imageUrl,
    createdAt: i.createdAt.toISOString(),
  }));

  const today = new Date().toISOString().slice(0, 10);

  return <AdminDashboard bookings={adminBookings} images={adminImages} today={today} />;
}
