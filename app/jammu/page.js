import HomeContent from "@/components/HomeContent";
import RegionSetter from "@/components/RegionSetter";
import { SITE_NAME, SITE_TAGLINE, SITE_DESCRIPTION, SITE_URL } from "@/lib/seo-constants";

export const metadata = {
  title: `Tutors in Jammu | ${SITE_NAME} - ${SITE_TAGLINE}`,
  description: "Find the best home tutors in Jammu. " + SITE_DESCRIPTION,
  alternates: {
    canonical: `${SITE_URL}/jammu`,
  },
};

export const dynamic = "force-static";
export const revalidate = 3600;

export default function JammuPage() {
  return (
    <>
      <RegionSetter region="jammu" />
      <HomeContent region="jammu" />
    </>
  );
}
