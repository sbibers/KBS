/**
 * Central registry of placeholder media used across the site.
 *
 * These are stock placeholder photos. To swap in the real KBS asset, replace
 * the file at the given path in `public/assets/images/` (same filename) --
 * no code changes needed.
 */
export const placeholders = {
  servicesCta: "/assets/images/services-cta-placeholder.jpg",
  homeCta: "/assets/images/home-cta-banner.png",
  servicesClosingCta: "/assets/images/services-cta-banner.png",
  projectsCta: "/assets/images/projects-cta-banner.png",
  reportingCta: "/assets/images/reporting-cta-banner.png",
  caseStudyAccounting: "/assets/images/case-study-accounting-placeholder.jpg",
  caseStudyTax: "/assets/images/case-study-tax-placeholder.jpg",
  caseStudyProgramming: "/assets/images/case-study-programming-placeholder.jpg",
  goal: "/assets/images/goal-placeholder.jpg",
  approach: "/assets/images/approach-placeholder.jpg",
  cta: "/assets/images/cta-placeholder.jpg",
  servicesHero: "/assets/images/services-hero-v2.png",
  projectsHero: "/assets/images/projects-hero-v2.png",
  newsHero: "/assets/images/reporting-hero-v2.png",
  newsFeatured: "/assets/images/news-featured-placeholder.jpg",
  careersHero: "/assets/images/careers-hero-v2.png",
  careersCulture: "/assets/images/careers-team-banner.png",
  contactHero: "/assets/images/contact-hero-v2.png",
  aboutHero: "/assets/images/about-hero-v2.png",
} as const;
