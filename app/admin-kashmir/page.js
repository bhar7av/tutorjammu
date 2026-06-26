import AdminDashboard from "@/components/AdminDashboard";
import RegionSetter from "@/components/RegionSetter";
import { KASHMIR_ADMIN_EMAILS } from "@/lib/firebase";

export const metadata = {
  title: "Admin Dashboard - Kashmir | Tutor Nest JK",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminKashmirPage() {
  return (
    <>
      <RegionSetter region="kashmir" />
      <AdminDashboard adminRegion="kashmir" allowedEmails={KASHMIR_ADMIN_EMAILS} />
    </>
  );
}
