import { CMSContentPage } from "@/components/layout/CMSContentPage";

export default function PrivacyPolicyPage() {
  return (
    <CMSContentPage
      slug="privacy-policy"
      fallbackTitle="Privacy Policy & GDPR"
      fallbackSubtitle="Strict data protection and zero raw card storage."
      fallbackBody="ARTISORA adheres to GDPR principles. Payment card tokens and signatures are processed exclusively by Stripe and Razorpay; raw card numbers and CVVs are never stored."
    />
  );
}
