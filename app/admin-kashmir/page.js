import AdminDashboard from "@/components/AdminDashboard";
import { KASHMIR_ADMIN_EMAILS } from "@/lib/firebase";

export const metadata = {
  title: "Admin Dashboard - Kashmir | Tutor Nest JK",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminKashmirPage() {
  return <AdminDashboard adminRegion="kashmir" allowedEmails={KASHMIR_ADMIN_EMAILS} />;
}
