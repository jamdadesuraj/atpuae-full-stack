"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const general_settings_routes_1 = require("../modules/general-settings/general-settings.routes");
const homeBanner_route_1 = require("../modules/homeBanner/homeBanner.route");
const about_route_1 = require("../modules/aboutUs/about.route");
const faq_route_1 = require("../modules/faq/faq.route");
const privacypolicy_route_1 = require("../modules/privacypolicy/privacypolicy.route");
const terms_route_1 = require("../modules/terms/terms.route");
const contacts_route_1 = require("../modules/contacts/contacts.route");
const projects_router_1 = require("../modules/projects/projects.router");
const whyUs_route_1 = require("../modules/whyUs/whyUs.route");
const howToOrders_route_1 = require("../modules/howToOrder/howToOrders.route");
const adminRoute_1 = require("../modules/admin/adminRoute");
const developers_route_1 = require("../modules/developers/developers.route");
const services_router_1 = require("../modules/services/services.router");
const slidingText_route_1 = require("../modules/slidingText/slidingText.route");
const ceoIntro_route_1 = require("../modules/ceo-intro/ceoIntro.route");
const ourProcess_route_1 = require("../modules/our-process/ourProcess.route");
const whyAtp_route_1 = require("../modules/whyAtp/whyAtp.route");
const ourTeam_route_1 = require("../modules/ourTeam/ourTeam.route");
const leadershipTeam_route_1 = require("../modules/leadershipteam/leadershipTeam.route");
const testimonials_route_1 = require("../modules/testimonials/testimonials.route");
const seoPages_route_1 = require("../modules/seo-pages/seoPages.route");
const router = (0, express_1.Router)();
const moduleRoutes = [
    {
        path: "/auth",
        route: adminRoute_1.adminAuthRouter,
    },
    {
        path: "/admin-auth",
        route: adminRoute_1.adminAuthRouter,
    },
    {
        path: "/home-banner",
        route: homeBanner_route_1.homeBannerRouter,
    },
    {
        path: "/developers",
        route: developers_route_1.developerRouter,
    },
    {
        path: "/projects",
        route: projects_router_1.projectsRouter,
    },
    {
        path: "/services",
        route: services_router_1.servicesRouter,
    },
    {
        path: "/sliding-text",
        route: slidingText_route_1.slidingTextRouter,
    },
    {
        path: "/ceo-intro",
        route: ceoIntro_route_1.ceoIntroRouter,
    },
    {
        path: "/our-process",
        route: ourProcess_route_1.ourProcessRouter,
    },
    {
        path: "/why-atp",
        route: whyAtp_route_1.whyAtpRouter,
    },
    {
        path: "/our-team",
        route: ourTeam_route_1.ourTeamRouter,
    },
    {
        path: "/leadership-team",
        route: leadershipTeam_route_1.leadershipTeamRouter,
    },
    {
        path: "/testimonials",
        route: testimonials_route_1.testimonialsRouter,
    },
    {
        path: "/why-choose-us",
        route: whyUs_route_1.whyChooseUsRouter,
    },
    {
        path: "/about-us",
        route: about_route_1.aboutUsRouter,
    },
    {
        path: "/enquiries-contacts",
        route: contacts_route_1.contactRouter,
    },
    {
        path: "/faq",
        route: faq_route_1.faqRouter,
    },
    {
        path: "/privacy-policy",
        route: privacypolicy_route_1.privacyPolicyRouter,
    },
    {
        path: "/terms-and-conditions",
        route: terms_route_1.termsRouter,
    },
    {
        path: "/how-to-order",
        route: howToOrders_route_1.howToOrderRouter,
    },
    {
        path: "/seo",
        route: seoPages_route_1.seoRouter,
    },
    {
        path: "/settings",
        route: general_settings_routes_1.generalSettingsRouter,
    },
];
moduleRoutes.forEach((route) => router.use(route.path, route.route));
exports.default = router;
