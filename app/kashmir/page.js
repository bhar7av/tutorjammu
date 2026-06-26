import HomeContent from "@/components/HomeContent";
import RegionSetter from "@/components/RegionSetter";
import { SITE_NAME, SITE_TAGLINE, SITE_DESCRIPTION, SITE_URL } from "@/lib/seo-constants";

export const metadata = {
  title: `Tutors in Kashmir | ${SITE_NAME} - ${SITE_TAGLINE}`,
  description: "Find the best home tutors in Kashmir. " + SITE_DESCRIPTION,
  alternates: {
    canonical: `${SITE_URL}/kashmir`,
  },
};

export const dynamic = "force-static";
export const revalidate = 3600;

export default function KashmirPage() {
  return (
    <>
      <RegionSetter region="kashmir" />
      <HomeContent region="kashmir" />
    </>
  );
}
