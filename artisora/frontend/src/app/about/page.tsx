import { CMSContentPage } from "@/components/layout/CMSContentPage";

export default function AboutPage() {
  return (
    <CMSContentPage
      slug="about-us"
      fallbackTitle="About ARTISORA — The World of Handmade"
      fallbackSubtitle="Connecting master artisans across 20+ countries with collectors worldwide."
      fallbackBody="ARTISORA is a global luxury handicraft marketplace empowering independent workshops, cooperatives, and master craftspeople to preserve generational skills while selling internationally with transparent multi-currency pricing."
    />
  );
}
