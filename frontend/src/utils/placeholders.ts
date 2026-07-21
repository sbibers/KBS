/**
 * Central registry of placeholder media used across the site.
 *
 * These are temporary stock photos. To swap in the real KBS asset, replace
 * the file at the given path in `public/assets/images/` (same filename) --
 * no code changes needed. Video slots point at `public/assets/videos/` and
 * currently have no file in place; components fall back to their poster
 * image until a real video is dropped in.
 */
export const placeholders = {
  hero: "/assets/videos/hero-placeholder.mp4",
  servicesCta: "/assets/images/services-cta-placeholder.jpg",
  caseStudyAccounting: "/assets/images/case-study-accounting-placeholder.jpg",
  caseStudyTax: "/assets/images/case-study-tax-placeholder.jpg",
  caseStudyProgramming: "/assets/images/case-study-programming-placeholder.jpg",
  testimonial1: "/assets/images/testimonial-1-placeholder.jpg",
  testimonial2: "/assets/images/testimonial-2-placeholder.jpg",
  testimonial3: "/assets/images/testimonial-3-placeholder.jpg",
  testimonial4: "/assets/images/testimonial-4-placeholder.jpg",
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

export const placeholderVideos = {
  hero: "/assets/videos/hero-placeholder.mp4",
} as const;
