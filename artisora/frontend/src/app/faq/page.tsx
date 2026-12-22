import { CMSContentPage } from "@/components/layout/CMSContentPage";

export default function FaqPage() {
  return (
    <CMSContentPage
      slug="faq"
      fallbackTitle="Frequently Asked Questions"
      fallbackSubtitle="Answers regarding authenticity, international shipping, currencies, and custom commissions."
      fallbackBody="Every piece on ARTISORA is crafted by a vetted workshop. Sellers set prices in their native currency, and ARTISORA converts amounts live without modifying the artisan's original value."
    />
  );
}
