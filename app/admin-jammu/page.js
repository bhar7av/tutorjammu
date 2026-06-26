import AdminDashboard from "@/components/AdminDashboard";
import { JAMMU_ADMIN_EMAILS } from "@/lib/firebase";

export const metadata = {
  title: "Admin Dashboard - Jammu | Tutor Nest JK",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminJammuPage() {
  return <AdminDashboard adminRegion="jammu" allowedEmails={JAMMU_ADMIN_EMAILS} />;
}
