import { CMSContentPage } from "@/components/layout/CMSContentPage";

export default function TermsPage() {
  return (
    <CMSContentPage
      slug="terms-and-conditions"
      fallbackTitle="Terms & Conditions"
      fallbackSubtitle="Global marketplace terms for buyers and artisan sellers."
      fallbackBody="All sellers warrant that listed works are genuinely handcrafted. International customs duties and local VAT rules are presented transparently prior to payment."
    />
  );
}
