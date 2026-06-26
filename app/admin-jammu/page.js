import AdminDashboard from "@/components/AdminDashboard";
import RegionSetter from "@/components/RegionSetter";
import { JAMMU_ADMIN_EMAILS } from "@/lib/firebase";

export const metadata = {
  title: "Admin Dashboard - Jammu | Tutor Nest JK",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminJammuPage() {
  return (
    <>
      <RegionSetter region="jammu" />
      <AdminDashboard adminRegion="jammu" allowedEmails={JAMMU_ADMIN_EMAILS} />
    </>
  );
}
