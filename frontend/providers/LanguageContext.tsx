"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export type Lang = "en" | "ar";

/* Add every translatable string here (same keys in both languages) */
const DICT = {
  en: {
    // Top bar
    "top.whyAtp": "Why ATP?",
    "top.faqs": "FAQ's",
    "top.ourTeam": "Our Team",
    "top.getQuote": "Get A Quote",

    // Main nav
    "nav.home": "Home",
    "nav.location": "Location",
    "nav.projects": "Projects",
    "nav.developers": "Developers",
    "nav.services": "Services",
    "nav.about": "About Us",
    "nav.contact": "Contact Us",

    // Mobile menu
    "nav.openMenu": "Open menu",
    "nav.closeMenu": "Close menu",

    "banner.loading": "Loading banner",
    "banner.errorTitle": "Something went wrong",
    "banner.errorDesc": "We couldn't load the banner. Please try again.",
    "banner.retry": "Try again",
    "banner.cta": "Our Services",
    "banner.pause": "Pause video",
    "banner.play": "Play video",
    "banner.mute": "Mute video",
    "banner.unmute": "Unmute video",
    "banner.ctaBtn": "Our Services",

    "dev.title": "AL THARWANEYA",
    "dev.colorTitle": "DEVELOPERS",
    "dev.loading": "Loading developers",
    "dev.errorTitle": "Something went wrong",
    "dev.errorDesc": "We couldn't load the developers. Please try again.",
    "dev.retry": "Try again",
    "dev.prev": "Previous",
    "dev.next": "Next",

    "sliding.loading": "Loading",
    "sliding.errorDesc": "We couldn't load this section.",
    "sliding.retry": "Try again",

    "process.loading": "Loading process",
    "process.errorTitle": "Something went wrong",
    "process.errorDesc": "We couldn't load this section. Please try again.",
    "process.retry": "Try again",
    "process.cta": "Get A Quote",

    "why.trusted1": "Trusted by",
    "why.trusted2": "Businesses",
    "why.trusted3": "Globally",
    "why.imgAlt": "ATP property management and maintenance team",
    "why.loading": "Loading",
    "why.errorTitle": "Something went wrong",
    "why.errorDesc": "We couldn't load this section. Please try again.",
    "why.retry": "Try again",

    // en
    "team.title": "Meet Our",
    "team.colorTitle": "EXPERT TEAM",
    "team.watermark": "Our Team",
    "team.prev": "Previous team member",
    "team.next": "Next team member",
    "team.show": "Show team member",
    "team.loading": "Loading team",
    "team.errorTitle": "Something went wrong",
    "team.errorDesc": "We couldn't load the team. Please try again.",
    "team.retry": "Try again",

    "leaders.loading": "Loading leadership team",
    "leaders.errorTitle": "Something went wrong",
    "leaders.errorDesc":
      "We couldn't load the leadership team. Please try again.",
    "leaders.retry": "Try again",

    // en
    "faq.explore": "Explore answers",
    "faq.title": "Frequently Asked Questions",
    "faq.questions": "Questions",
    "faq.emptyTitle": "Questions coming soon",
    "faq.emptyDesc": "We are preparing helpful answers.",
    "faq.stillTitle": "Still have questions?",
    "faq.stillDesc": "Our team is ready to help with your property needs.",
    "faq.contact": "Contact Our Team",
    "faq.loading": "Loading questions",
    "faq.errorTitle": "Something went wrong",
    "faq.errorDesc": "We couldn't load the questions. Please try again.",
    "faq.retry": "Try again",

    // en
    "test.label": "Client Feedback",
    "test.heading": "Trusted by Businesses, Valued by Clients",
    "test.prev": "Previous testimonial",
    "test.next": "Next testimonial",
    "test.basedOn": "Based on",
    "test.googleReviews": "200+ Google Reviews",
    "test.rated": "Rated",
    "test.excellent": "Excellent",
    "test.onTrustpilot": "on Trustpilot",
    "test.loading": "Loading testimonials",
    "test.errorTitle": "Something went wrong",
    "test.errorDesc": "We couldn't load the testimonials. Please try again.",
    "test.retry": "Try again",

    // en
    "privacy.contents": "Contents",
    "privacy.contactTitle": "Contact Us",
    "privacy.emailUs": "Email us",
    "privacy.callUs": "Call us",
    "privacy.emptyTitle": "Content coming soon",
    "privacy.loading": "Loading privacy policy",
    "privacy.errorTitle": "Something went wrong",
    "privacy.errorDesc":
      "We couldn't load the privacy policy. Please try again.",
    "privacy.retry": "Try again",

    "projects.explore": "Explore projects",
    "projects.errorTitle": "Couldn't load projects",
    "projects.errorDesc":
      "Something went wrong while loading the projects. Please try again.",
    "projects.retry": "Try again",
    "projects.ctaEyebrow": "Let's Talk",
    "projects.ctaTitle": "Need the right solution for your business?",
    "projects.ctaDesc":
      "Speak with our experts and discover how we can help your business move forward.",
    "projects.getQuote": "Get a Quote",
    "projects.emptyTitle": "No projects available yet.",

    // English
    "projectDetail.loading": "Loading project",
    "projectDetail.errorTitle": "Couldn't load this project",
    "projectDetail.errorDesc":
      "Something went wrong while loading the project. Please try again.",
    "projectDetail.retry": "Try again",
    "projectDetail.badge": "Al Tharwaney Projects",
    "projectDetail.formTitle": "Get A",
    "projectDetail.formTitleAccent": "Quote",
    "projectDetail.formSubtitle":
      "Make outsourcing a reality as quick as 24 hours!",
    "projectDetail.thanksTitle": "Thank you!",
    "projectDetail.thanksDesc":
      "We've received your request and will contact you shortly.",
    "projectDetail.fullName": "Your Name",
    "projectDetail.business": "Business Name",
    "projectDetail.email": "Email Address",
    "projectDetail.phone": "Mobile",
    "projectDetail.location": "Select a Location",
    "projectDetail.message": "How can we help you?",
    "projectDetail.send": "Send Message",
    "projectDetail.secure":
      "No obligation. Your information is secure and confidential.",

    // English
    "projectInfo.loading": "Loading project details",
    "projectInfo.errorTitle": "Couldn't load project details",
    "projectInfo.errorDesc":
      "Something went wrong while loading this project. Please try again.",
    "projectInfo.retry": "Try again",
    "projectInfo.badge": "Project",
    "projectInfo.amenities": "Amenities",
    "projectInfo.logoAlt": "Company logo",

    // English
    "counter.loading": "Loading units",
    "counter.errorTitle": "Couldn't load units",
    "counter.errorDesc":
      "Something went wrong while loading the units. Please try again.",
    "counter.retry": "Try again",
    "counter.brand": "AL THARWANEYA",
    "counter.heading": "NUMBER OF UNITS",
    "counter.total": "Total Units",

    "developers.badge": "Our Partners",
    "developers.titlePrefix": "AL Tharwaneya",
    "developers.titleAccent": "Developers",

    "services.explore": "Explore service",

    "services.badge": "Our Service",

    // en
    "aboutUs.tabMission": "Mission",
    "aboutUs.tabVision": "Vision",
    "aboutUs.tabValues": "Core Values",
    "aboutUs.ourMission": "Our Mission",
    "aboutUs.ourVision": "Our Vision",
    "aboutUs.loading": "Loading...",
    "aboutUs.error": "Something went wrong.",
    "aboutUs.retry": "Retry",
  },
  ar: {
    // Top bar
    "top.whyAtp": "لماذا ATP؟",
    "top.faqs": "الأسئلة الشائعة",
    "top.ourTeam": "فريقنا",
    "top.getQuote": "احصل على عرض سعر",

    // Main nav
    "nav.home": "الرئيسية",
    "nav.location": "الموقع",
    "nav.projects": "المشاريع",
    "nav.developers": "المطورون",
    "nav.services": "الخدمات",
    "nav.about": "من نحن",
    "nav.contact": "اتصل بنا",

    // Mobile menu
    "nav.openMenu": "افتح القائمة",
    "nav.closeMenu": "أغلق القائمة",

    "banner.loading": "جارٍ تحميل البانر",
    "banner.errorTitle": "حدث خطأ ما",
    "banner.errorDesc": "تعذّر تحميل البانر. يرجى المحاولة مرة أخرى.",
    "banner.retry": "حاول مرة أخرى",
    "banner.cta": "خدماتنا",
    "banner.pause": "إيقاف الفيديو مؤقتًا",
    "banner.play": "تشغيل الفيديو",
    "banner.mute": "كتم الصوت",
    "banner.unmute": "إلغاء كتم الصوت",
    "banner.ctaBtn": "خدماتنا",

    "dev.title": "الثروانية",
    "dev.colorTitle": "المطورون",
    "dev.loading": "جارٍ تحميل المطورين",
    "dev.errorTitle": "حدث خطأ ما",
    "dev.errorDesc": "تعذّر تحميل المطورين. يرجى المحاولة مرة أخرى.",
    "dev.retry": "حاول مرة أخرى",
    "dev.prev": "السابق",
    "dev.next": "التالي",

    "sliding.loading": "جارٍ التحميل",
    "sliding.errorDesc": "تعذّر تحميل هذا القسم.",
    "sliding.retry": "حاول مرة أخرى",

    "process.loading": "جارٍ تحميل مراحل العمل",
    "process.errorTitle": "حدث خطأ ما",
    "process.errorDesc": "تعذّر تحميل هذا القسم. يرجى المحاولة مرة أخرى.",
    "process.retry": "حاول مرة أخرى",
    "process.cta": "احصل على عرض سعر",

    "why.trusted1": "موثوق من",
    "why.trusted2": "الشركات",
    "why.trusted3": "حول العالم",
    "why.imgAlt": "فريق ATP لإدارة العقارات وصيانتها",
    "why.loading": "جارٍ التحميل",
    "why.errorTitle": "حدث خطأ ما",
    "why.errorDesc": "تعذّر تحميل هذا القسم. يرجى المحاولة مرة أخرى.",
    "why.retry": "حاول مرة أخرى",

    // ar
    "team.title": "تعرف على",
    "team.colorTitle": "فريق الخبراء",
    "team.watermark": "فريقنا",
    "team.prev": "عضو الفريق السابق",
    "team.next": "عضو الفريق التالي",
    "team.show": "عرض عضو الفريق",
    "team.loading": "جارٍ تحميل الفريق",
    "team.errorTitle": "حدث خطأ ما",
    "team.errorDesc": "تعذّر تحميل الفريق. يرجى المحاولة مرة أخرى.",
    "team.retry": "حاول مرة أخرى",

    "leaders.loading": "جارٍ تحميل فريق القيادة",
    "leaders.errorTitle": "حدث خطأ ما",
    "leaders.errorDesc": "تعذّر تحميل فريق القيادة. يرجى المحاولة مرة أخرى.",
    "leaders.retry": "حاول مرة أخرى",

    // ar
    "faq.explore": "اكتشف الإجابات",
    "faq.title": "الأسئلة الشائعة",
    "faq.questions": "أسئلة",
    "faq.emptyTitle": "الأسئلة قادمة قريبًا",
    "faq.emptyDesc": "نحن نعدّ إجابات مفيدة.",
    "faq.stillTitle": "هل لا تزال لديك أسئلة؟",
    "faq.stillDesc": "فريقنا جاهز لمساعدتك في احتياجاتك العقارية.",
    "faq.contact": "تواصل مع فريقنا",
    "faq.loading": "جارٍ تحميل الأسئلة",
    "faq.errorTitle": "حدث خطأ ما",
    "faq.errorDesc": "تعذّر تحميل الأسئلة. يرجى المحاولة مرة أخرى.",
    "faq.retry": "حاول مرة أخرى",

    // ar
    "test.label": "آراء العملاء",
    "test.heading": "موثوقون من قبل الشركات، ومحل تقدير العملاء",
    "test.prev": "الرأي السابق",
    "test.next": "الرأي التالي",
    "test.basedOn": "بناءً على",
    "test.googleReviews": "أكثر من 200 تقييم على Google",
    "test.rated": "تقييم",
    "test.excellent": "ممتاز",
    "test.onTrustpilot": "على Trustpilot",
    "test.loading": "جارٍ تحميل الآراء",
    "test.errorTitle": "حدث خطأ ما",
    "test.errorDesc": "تعذّر تحميل الآراء. يرجى المحاولة مرة أخرى.",
    "test.retry": "حاول مرة أخرى",

    // ar
    "privacy.contents": "المحتويات",
    "privacy.contactTitle": "اتصل بنا",
    "privacy.emailUs": "راسلنا عبر البريد",
    "privacy.callUs": "اتصل بنا",
    "privacy.emptyTitle": "المحتوى قادم قريبًا",
    "privacy.loading": "جارٍ تحميل سياسة الخصوصية",
    "privacy.errorTitle": "حدث خطأ ما",
    "privacy.errorDesc": "تعذّر تحميل سياسة الخصوصية. يرجى المحاولة مرة أخرى.",
    "privacy.retry": "حاول مرة أخرى",

    "projects.explore": "استكشف المشاريع",
    "projects.errorTitle": "تعذّر تحميل المشاريع",
    "projects.errorDesc":
      "حدث خطأ أثناء تحميل المشاريع. يرجى المحاولة مرة أخرى.",
    "projects.retry": "حاول مرة أخرى",
    "projects.ctaEyebrow": "لنتحدث",
    "projects.ctaTitle": "هل تحتاج إلى الحل المناسب لعملك؟",
    "projects.ctaDesc":
      "تحدث مع خبرائنا واكتشف كيف يمكننا مساعدة عملك على المضي قدمًا.",
    "projects.getQuote": "احصل على عرض سعر",
    "projects.emptyTitle": "لا توجد مشاريع متاحة حاليًا.",

    // Arabic
    "projectDetail.loading": "جارٍ تحميل المشروع",
    "projectDetail.errorTitle": "تعذّر تحميل هذا المشروع",
    "projectDetail.errorDesc":
      "حدث خطأ أثناء تحميل المشروع. يرجى المحاولة مرة أخرى.",
    "projectDetail.retry": "حاول مرة أخرى",
    "projectDetail.badge": "مشاريع الثروة",
    "projectDetail.formTitle": "احصل على",
    "projectDetail.formTitleAccent": "عرض سعر",
    "projectDetail.formSubtitle":
      "اجعل الاستعانة بمصادر خارجية حقيقة في أقل من 24 ساعة!",
    "projectDetail.thanksTitle": "شكرًا لك!",
    "projectDetail.thanksDesc": "لقد استلمنا طلبك وسنتواصل معك قريبًا.",
    "projectDetail.fullName": "الاسم",
    "projectDetail.business": "اسم النشاط التجاري",
    "projectDetail.email": "البريد الإلكتروني",
    "projectDetail.phone": "رقم الجوال",
    "projectDetail.location": "اختر الموقع",
    "projectDetail.message": "كيف يمكننا مساعدتك؟",
    "projectDetail.send": "إرسال الرسالة",
    "projectDetail.secure": "دون أي التزام. معلوماتك آمنة وسرية.",

    // Arabic
    "projectInfo.loading": "جارٍ تحميل تفاصيل المشروع",
    "projectInfo.errorTitle": "تعذّر تحميل تفاصيل المشروع",
    "projectInfo.errorDesc":
      "حدث خطأ أثناء تحميل هذا المشروع. يرجى المحاولة مرة أخرى.",
    "projectInfo.retry": "حاول مرة أخرى",
    "projectInfo.badge": "المشروع",
    "projectInfo.amenities": "المرافق",
    "projectInfo.logoAlt": "شعار الشركة",

    // Arabic
    "counter.loading": "جارٍ تحميل الوحدات",
    "counter.errorTitle": "تعذّر تحميل الوحدات",
    "counter.errorDesc": "حدث خطأ أثناء تحميل الوحدات. يرجى المحاولة مرة أخرى.",
    "counter.retry": "حاول مرة أخرى",
    "counter.brand": "الثرواني",
    "counter.heading": "عدد الوحدات",
    "counter.total": "إجمالي الوحدات",

    "developers.badge": "شركاؤنا",
    "developers.titlePrefix": "الثروانية",
    "developers.titleAccent": "المطورون",

    "services.explore": "اكتشف الخدمة",
    "services.badge": "خدماتنا",

    // ar
    "aboutUs.tabMission": "الرسالة",
    "aboutUs.tabVision": "الرؤية",
    "aboutUs.tabValues": "القيم الأساسية",
    "aboutUs.ourMission": "رسالتنا",
    "aboutUs.ourVision": "رؤيتنا",
    "aboutUs.loading": "جارٍ التحميل...",
    "aboutUs.error": "حدث خطأ ما.",
    "aboutUs.retry": "إعادة المحاولة",
  },
} as const;

export type TKey = keyof (typeof DICT)["en"];

type Ctx = {
  lang: Lang;
  dir: "ltr" | "rtl";
  setLang: (l: Lang) => void;
  t: (key: TKey) => string;
};

const LanguageContext = createContext<Ctx | null>(null);

export const LanguageProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  // Start with "en" so server and client HTML match, then restore saved choice
  const [lang, setLangState] = useState<Lang>("en");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("lang");
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (saved === "ar" || saved === "en") setLangState(saved);
    } catch {}
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try {
      localStorage.setItem("lang", l);
    } catch {}
  }, []);

  const t = useCallback((key: TKey) => DICT[lang][key] ?? DICT.en[key], [lang]);

  return (
    <LanguageContext.Provider
      value={{ lang, dir: lang === "ar" ? "rtl" : "ltr", setLang, t }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const ctx = useContext(LanguageContext);
  if (!ctx)
    throw new Error("useLanguage must be used inside <LanguageProvider>");
  return ctx;
};
