import { CMSContentPage } from "@/components/layout/CMSContentPage";

export default function ShippingPolicyPage() {
  return (
    <CMSContentPage
      slug="shipping-policy"
      fallbackTitle="International Shipping & Customs Policy"
      fallbackSubtitle="Insured dispatch via DHL Express, FedEx International, UPS, and India Post."
      fallbackBody="Fragile ceramics, stone, and glass pieces are packed in archival multi-wall crating. Orders over $280 USD qualify for complimentary insured express shipping."
    />
  );
}
