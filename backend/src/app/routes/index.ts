import { Router } from "express";

import { generalSettingsRouter } from "../modules/general-settings/general-settings.routes";
import { homeBannerRouter } from "../modules/homeBanner/homeBanner.route";
import { aboutUsRouter } from "../modules/aboutUs/about.route";

import { faqRouter } from "../modules/faq/faq.route";

import { privacyPolicyRouter } from "../modules/privacypolicy/privacypolicy.route";
import { termsRouter } from "../modules/terms/terms.route";

import { contactRouter } from "../modules/contacts/contacts.route";

import { projectsRouter } from "../modules/projects/projects.router";
import { whyChooseUsRouter } from "../modules/whyUs/whyUs.route";
import { howToOrderRouter } from "../modules/howToOrder/howToOrders.route";

import { adminAuthRouter } from "../modules/admin/adminRoute";
import { developerRouter } from "../modules/developers/developers.route";
import { servicesRouter } from "../modules/services/services.router";
import { slidingTextRouter } from "../modules/slidingText/slidingText.route";
import { ceoIntroRouter } from "../modules/ceo-intro/ceoIntro.route";
import { ourProcessRouter } from "../modules/our-process/ourProcess.route";
import { whyAtpRouter } from "../modules/whyAtp/whyAtp.route";
import { ourTeamRouter } from "../modules/ourTeam/ourTeam.route";
import { leadershipTeamRouter } from "../modules/leadershipteam/leadershipTeam.route";
import { testimonialsRouter } from "../modules/testimonials/testimonials.route";
import { seoRouter } from "../modules/seo-pages/seoPages.route";

const router = Router();
const moduleRoutes = [
  {
    path: "/auth",
    route: adminAuthRouter,
  },
  {
    path: "/admin-auth",
    route: adminAuthRouter,
  },

  {
    path: "/home-banner",
    route: homeBannerRouter,
  },
  {
    path: "/developers",
    route: developerRouter,
  },
  {
    path: "/projects",
    route: projectsRouter,
  },
  {
    path: "/services",
    route: servicesRouter,
  },
  {
    path: "/sliding-text",
    route: slidingTextRouter,
  },

  {
    path: "/ceo-intro",
    route: ceoIntroRouter,
  },
  {
    path: "/our-process",
    route: ourProcessRouter,
  },
  {
    path: "/why-atp",
    route: whyAtpRouter,
  },
  {
    path: "/our-team",
    route: ourTeamRouter,
  },
  {
    path: "/leadership-team",
    route: leadershipTeamRouter,
  },
  {
    path: "/testimonials",
    route: testimonialsRouter,
  },

  {
    path: "/why-choose-us",
    route: whyChooseUsRouter,
  },
  {
    path: "/about-us",
    route: aboutUsRouter,
  },

  {
    path: "/enquiries-contacts",
    route: contactRouter,
  },

  {
    path: "/faq",
    route: faqRouter,
  },

  {
    path: "/privacy-policy",
    route: privacyPolicyRouter,
  },
  {
    path: "/terms-and-conditions",
    route: termsRouter,
  },
  {
    path: "/how-to-order",
    route: howToOrderRouter,
  },

  {
    path: "/seo",
    route: seoRouter,
  },
  {
    path: "/settings",
    route: generalSettingsRouter,
  },
];

moduleRoutes.forEach((route) => router.use(route.path, route.route));

export default router;
