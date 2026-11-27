// cypress/e2e/home.cy.ts
// Needs `npm run dev` running and baseUrl set in cypress.config.ts (http://localhost:3000)

const WAVE_LTR = "M0.22,0 C0.12,0.12 0,0.25 0,0.38 C0,0.6 0.12,0.8 0,1";

const en = {
  h1: "Expert Advice to Help You Grow",
  highlight: "Expert Advice ",
  intro:
    "Independent audit, accounting and tax services for businesses across the UAE, from an Emirati firm with more than 25 years of experience.",
  ctaCall: "Book Free 20-Min Call",
  ctaTax: "Explore Tax Services",
  speak: "— Speak Directly with an Expert —",
  ftaLine1: "FTA Approved",
  ftaLine2: "Tax Agency",
  ftaNo: "No. 30008692",
  partner: "Business Setup Partner",
  partnerSub: "for Dubai Free Zones",
  years: "25+ YEARS",
  yearsSub: "of Experience",
  yearsCount: "You Can Count On",
  google: "from 200+ Google Reviews",
  trustpilot: "from 75+ Trustpilot Reviews",
  trusted:
    "Trusted by 1,000+ Businesses in the UAE and worldwide to stay compliant and find the best opportunities.",
};

// The banner is the <section> that contains the page's h1
const banner = () => cy.get("h1").first().closest("section");

describe("Home banner", () => {
  beforeEach(() => {
    cy.visit("/");
  });

  // ---------- Language / direction ----------
  describe("language and direction", () => {
    it("renders English / LTR by default", () => {
      banner().should("have.attr", "lang", "en");
      banner().should("have.attr", "dir", "ltr");
    });
  });

  // ---------- Content ----------
  describe("content", () => {
    it("renders a single h1 with a highlighted first part", () => {
      cy.get("h1").should("have.length", 1).and("contain.text", en.h1);
      cy.get("h1 span").first().should("have.text", en.highlight);
    });

    it("renders the intro paragraph", () => {
      banner().contains("p", en.intro).should("be.visible");
    });

    it("renders both call-to-action buttons", () => {
      banner().contains(en.ctaCall).should("be.visible");
      banner().contains(en.ctaTax).should("be.visible");
    });

    it("renders the 'speak to an expert' line", () => {
      banner().contains(en.speak).should("be.visible");
    });

    it("renders the FTA trust card", () => {
      banner().contains("h3", en.ftaLine1).should("contain.text", en.ftaLine2);
      banner().contains(en.ftaNo).should("be.visible");
    });

    it("renders the business setup partner card", () => {
      banner().contains("h3", en.partner).should("be.visible");
      banner().contains(en.partnerSub).should("be.visible");
    });

    it("renders the years-of-experience card", () => {
      banner().contains("h3", en.years).should("be.visible");
      banner().contains(en.yearsSub).should("be.visible");
      banner().contains(en.yearsCount).should("be.visible");
    });

    it("renders both review summaries with rating and stars", () => {
      banner().contains(en.google).should("be.visible");
      banner().contains(en.trustpilot).should("be.visible");

      banner()
        .find("span")
        .then(($spans) => {
          const text = (el: HTMLElement) => el.textContent?.trim();
          expect($spans.filter((_, el) => text(el) === "4.8")).to.have.length(
            2,
          );
          expect($spans.filter((_, el) => text(el) === "★★★★★")).to.have.length(
            2,
          );
        });
    });

    it("renders the trusted-by line", () => {
      banner().contains("p", en.trusted).should("be.visible");
    });

    it("renders exactly three h3 trust headings", () => {
      banner().find("h3").should("have.length", 3);
    });
  });

  // ---------- Background video ----------
  describe("background video", () => {
    it("points at the expected source and poster", () => {
      banner()
        .find("video")
        .should("have.attr", "src", "/img/banner/1.mp4")
        .and("have.attr", "poster", "/images/dubai-hero.jpg");
    });

    it("is a silent, looping, inline background video", () => {
      banner()
        .find("video")
        .should("have.attr", "autoplay")
        .and("have.attr", "loop")
        .and("have.attr", "playsinline");
      banner().find("video").should("have.prop", "muted", true);
    });
  });

  // ---------- Wave clip-path ----------
  describe("wave clip shape", () => {
    it("uses #wave-clip with the LTR wave", () => {
      cy.get("#wave-clip").should("exist");
      cy.get("#wave-clip-rtl").should("not.exist");
      cy.get("#wave-clip path").should(
        "have.attr",
        "d",
        `${WAVE_LTR} L1,1 L1,0 Z`,
      );
      cy.get("#wave-clip").should(
        "have.attr",
        "clipPathUnits",
        "objectBoundingBox",
      );
    });

    it("draws the golden outline along the wave", () => {
      banner()
        .find('svg[viewBox="0 0 1 1"] path')
        .should("have.attr", "d", WAVE_LTR)
        .and("have.attr", "stroke", "#fab923")
        .and("have.attr", "fill", "none");
    });
  });

  // ---------- Responsive ----------
  describe("responsive layout", () => {
    it("shows the desktop-only background image on large screens", () => {
      cy.viewport(1280, 800);
      banner().find('img[alt=""]').first().should("be.visible");
    });

    it("hides the desktop background image and wave outline on mobile", () => {
      cy.viewport(375, 667);
      banner().find('img[alt=""]').first().should("not.be.visible");
      banner().find('svg[viewBox="0 0 1 1"]').should("not.be.visible");
    });

    it("keeps all content visible on mobile", () => {
      cy.viewport(375, 667);
      cy.contains("h1", en.h1).should("be.visible");
      banner().contains(en.ctaCall).should("be.visible");
      banner().contains(en.trusted).should("be.visible");
    });

    it("lays trust cards out as 2 columns on mobile and 4 on a wide desktop", () => {
      const columns = () =>
        banner()
          .find("h3")
          .first()
          .closest(".grid")
          .invoke("css", "grid-template-columns");

      cy.viewport(375, 667);
      columns().then((v) =>
        expect(String(v).trim().split(/\s+/)).to.have.length(2),
      );

      cy.viewport(1536, 900);
      columns().then((v) =>
        expect(String(v).trim().split(/\s+/)).to.have.length(4),
      );
    });
  });

  // ---------- Accessibility ----------
  describe("accessibility", () => {
    it("has no images missing an alt attribute in the banner", () => {
      banner()
        .find("img")
        .each(($img) => {
          expect($img[0].hasAttribute("alt")).to.eq(true);
        });
    });
  });

  // ---------- Assets exist in /public ----------
  describe("assets", () => {
    [
      "/img/banner/1.mp4",
      "/images/dubai-hero.jpg",
      "/img/banner/bg7.avif",
    ].forEach((path) => {
      it(`serves ${path}`, () => {
        cy.request({ url: path, failOnStatusCode: false })
          .its("status")
          .should("eq", 200);
      });
    });
  });
});
