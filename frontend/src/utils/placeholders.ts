/**
 * Central registry of placeholder media used across the site.
 *
 * These are stock placeholder photos. To swap in the real KBS asset, replace
 * the file at the given path in `public/assets/images/` (same filename) --
 * no code changes needed. The hero video is also a placeholder asset and can
 * be replaced at its existing path without changing component code.
 */
export const placeholders = {
  hero: "/assets/videos/hero-placeholder_1.mp4",
  servicesCta: "/assets/images/services-cta-placeholder.jpg",
  caseStudyAccounting: "/assets/images/case-study-accounting-placeholder.jpg",
  caseStudyTax: "/assets/images/case-study-tax-placeholder.jpg",
  caseStudyProgramming: "/assets/images/case-study-programming-placeholder.jpg",
  goal: "/assets/images/goal-placeholder.jpg",
  approach: "/assets/images/approach-placeholder.jpg",
  cta: "/assets/images/cta-placeholder.jpg",
  servicesHero: "/assets/images/services-placeholder.jpg",
  projectsHero: "/assets/images/projects-placeholder.jpg",
  newsHero: "/assets/images/news-placeholder.jpg",
  newsFeatured: "/assets/images/news-featured-placeholder.jpg",
  careersHero: "/assets/images/careers-placeholder.jpg",
  careersCulture: "/assets/images/careers-culture-placeholder.jpg",
  contactHero: "/assets/images/contact-placeholder.jpg",
} as const;
