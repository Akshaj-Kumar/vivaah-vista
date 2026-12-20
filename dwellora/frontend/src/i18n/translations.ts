export type SupportedLang = 'en' | 'hi';

export const TRANSLATIONS: Record<SupportedLang, Record<string, string>> = {
  en: {
    brandName: 'DWELLORA',
    tagline: 'Your Space. Our Responsibility.',
    announcement: 'DWELLORA Prime: Save up to 20% + Priority Dispatch across 8+ Indian Cities',
    heroHeadline: 'Every Home Need. One Trusted Platform.',
    heroSubtitle:
      'From everyday repairs to complete property care and professional security, book trusted experts with DWELLORA.',
    bookServiceCta: 'Book a Service',
    exploreServicesCta: 'Explore Services',
    searchPlaceholder: 'Search electrician, deep cleaning, AC repair, security guards...',
    login: 'Login',
    register: 'Register',
    emergencyTitle: '24/7 Emergency Home Assistance',
    securityTitle: 'PSARA-Compliant Security & Personal Protection',
    cleaningTitle: 'Deep Cleaning & Maintenance Packages',
    howItWorksTitle: 'How DWELLORA Works',
    whyChooseTitle: 'Why Choose DWELLORA?',
    verifiedTitle: 'Verified & Onboarding Professionals',
    offersTitle: 'Special Offers & Seasonal Discounts',
    reviewsTitle: 'Customer Reviews & Testimonials',
    citiesTitle: 'Cities We Serve Across India',
    partnerTitle: 'Become a DWELLORA Service Partner',
    corporateTitle: 'Corporate & Property Management Solutions',
    faqTitle: 'Frequently Asked Questions',
    newsletterTitle: 'Stay Ahead on Home Care & Seasonal Maintenance',
  },
  hi: {
    brandName: 'DWELLORA',
    tagline: 'आपका स्थान। हमारी ज़िम्मेदारी।',
    announcement: 'DWELLORA प्राइम: 8+ भारतीय शहरों में 20% तक बचत और प्राथमिकता सेवा पाएं',
    heroHeadline: 'हर घर की ज़रूरत। एक भरोसेमंद प्लेटफॉर्म।',
    heroSubtitle:
      'दैनिक मरम्मत से लेकर संपूर्ण प्रॉपर्टी देखभाल और पेशेवर सुरक्षा तक, DWELLORA के साथ विश्वसनीय विशेषज्ञ बुक करें।',
    bookServiceCta: 'सेवा बुक करें',
    exploreServicesCta: 'सेवाएं देखें',
    searchPlaceholder: 'इलेक्ट्रीशियन, डीप क्लीनिंग, एसी रिपेयर, सुरक्षा गार्ड खोजें...',
    login: 'लॉगिन',
    register: 'रजिस्टर करें',
    emergencyTitle: '24/7 आपातकालीन घरेलू सहायता',
    securityTitle: 'PSARA-अनुपालक सुरक्षा और व्यक्तिगत संरक्षण',
    cleaningTitle: 'डीप क्लीनिंग और मेंटेनेंस पैकेज',
    howItWorksTitle: 'DWELLORA कैसे काम करता है',
    whyChooseTitle: 'DWELLORA ही क्यों चुनें?',
    verifiedTitle: 'सत्यापित और ऑनबोर्डिंग विशेषज्ञ',
    offersTitle: 'विशेष ऑफ़र और मौसमी छूट',
    reviewsTitle: 'ग्राहक समीक्षाएं और अनुभव',
    citiesTitle: 'भारत के शहर जहाँ हमारी सेवाएं उपलब्ध हैं',
    partnerTitle: 'DWELLORA सर्विस पार्टनर बनें',
    corporateTitle: 'कॉर्पोरेट और प्रॉपर्टी मैनेजमेंट समाधान',
    faqTitle: 'अक्सर पूछे जाने वाले प्रश्न',
    newsletterTitle: 'घरेलू देखभाल और मौसमी रखरखाव से अपडेट रहें',
  },
};

export function t(lang: SupportedLang, key: string): string {
  return TRANSLATIONS[lang]?.[key] || TRANSLATIONS.en[key] || key;
}
