export interface ImageRecord {
  id: number;
  filename: string;
  url: string;
  fileType: string | null;
  fileSize: number | null;
  uploadedById: number;
  createdAt: string;
}

export type PageHeroKey = "HOME" | "ABOUT" | "SERVICES" | "TRAINING" | "CAREERS" | "CONTACT" | "ASSESSMENT" | "PACKAGES";

export interface PageHero {
  id: number;
  page: PageHeroKey;
  mediaId: number | null;
  media?: ImageRecord | null;
  updatedAt: string;
}

export interface Service {
  id: number;
  /** Public URL segment: /services/<slug>. */
  slug?: string | null;
  titleEn: string;
  titleAr: string;
  descriptionEn: string;
  descriptionAr: string;
  detailsEn?: string | null;
  detailsAr?: string | null;
  imageId: number | null;
  displayOrder: number;
  image?: ImageRecord | null;
  status: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Project {
  id: number;
  categoryEn: string;
  categoryAr: string;
  titleEn: string;
  titleAr: string;
  descriptionEn: string;
  descriptionAr: string;
  imageId: number | null;
  displayOrder: number;
  image?: ImageRecord | null;
  status: boolean;
  createdAt: string;
  updatedAt: string;
}

export type NewsStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";

export interface News {
  id: number;
  authorId: number;
  author?: { id: number; name: string; email: string };
  imageId: number | null;
  image?: ImageRecord | null;
  titleEn: string;
  titleAr: string;
  contentEn: string;
  contentAr: string;
  displayOrder: number;
  status: NewsStatus;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export type JobStatus = "OPEN" | "CLOSED";

export interface Job {
  id: number;
  titleEn: string;
  titleAr: string;
  descriptionEn: string;
  descriptionAr: string;
  location: string | null;
  employmentType: string | null;
  displayOrder: number;
  status: JobStatus;
  createdAt: string;
  updatedAt: string;
}

export type ApplicationStatus = "NEW" | "REVIEWED" | "ACCEPTED" | "REJECTED";

export interface Application {
  id: number;
  jobId: number;
  job?: Job;
  fullName: string;
  email: string;
  phone: string;
  cvUrl: string;
  message: string | null;
  status: ApplicationStatus;
  createdAt: string;
}

export type MessageStatus = "NEW" | "READ" | "REPLIED";

export interface ContactMessage {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  subject: string | null;
  message: string;
  status: MessageStatus;
  createdAt: string;
}

export interface Settings {
  id: number;
  companyNameEn: string;
  companyNameAr: string;
  logoId: number | null;
  logo?: ImageRecord | null;
  email: string | null;
  phone: string | null;
  whatsapp: string | null;
  addressEn: string | null;
  addressAr: string | null;
  linkedin: string | null;
  facebook: string | null;
  instagram: string | null;
  trainingApplicationsOpen?: boolean;
  updatedAt: string;
}

export interface Employee {
  id: number;
  nameEn: string;
  nameAr: string;
  positionEn: string;
  positionAr: string;
  biographyEn: string;
  biographyAr: string;
  imageId: number | null;
  image?: ImageRecord | null;
  displayOrder: number;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AboutPage {
  id: number;
  aboutTextEn: string;
  aboutTextAr: string;
  whyKbs: Array<{ en: string; ar: string }>;
  employees: Employee[];
  createdAt: string;
  updatedAt: string;
}

export interface Statistic {
  id: number;
  titleEn: string;
  titleAr: string;
  value: string;
  icon: string | null;
  status: boolean;
  createdAt: string;
}

export type AuditAction = "CREATE" | "UPDATE" | "DELETE";

export interface AuditLog {
  id: number;
  adminId: number;
  admin?: { id: number; name: string; email: string };
  action: AuditAction;
  tableName: string;
  recordId: number;
  createdAt: string;
}

export interface Paginated<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export type AssessmentQuestionType =
  | "SHORT_TEXT"
  | "LONG_TEXT"
  | "NUMBER"
  | "YES_NO"
  | "SINGLE_CHOICE"
  | "MULTIPLE_CHOICE";

export type AssessmentSubmissionStatus = "NEW" | "REVIEWED" | "CONTACTED" | "COMPLETED";

export interface AssessmentOption {
  id: number;
  questionId?: number;
  textEn: string;
  textAr: string;
  points?: number;
  displayOrder: number;
  isActive?: boolean;
}

export interface AssessmentQuestion {
  id: number;
  sectionId?: number;
  textEn: string;
  textAr: string;
  helpTextEn: string | null;
  helpTextAr: string | null;
  type: AssessmentQuestionType;
  isRequired: boolean;
  contributesToScore?: boolean;
  displayOrder: number;
  isActive?: boolean;
  options: AssessmentOption[];
}

export interface AssessmentClassification {
  id: number;
  sectionId: number;
  nameEn: string;
  nameAr: string;
  minScore: number;
  maxScore: number;
  displayOrder: number;
  isActive: boolean;
}

export interface AssessmentSectionSummary {
  id: number;
  titleEn: string;
  titleAr: string;
  descriptionEn: string | null;
  descriptionAr: string | null;
  displayOrder: number;
  showClassification: boolean;
  _count?: { questions: number; submissions?: number };
}

export interface AssessmentSection extends AssessmentSectionSummary {
  isActive?: boolean;
  questions: AssessmentQuestion[];
  classifications?: AssessmentClassification[];
}

export interface AssessmentAnswerSnapshot {
  id: number;
  questionTextEnSnapshot: string;
  questionTextArSnapshot: string;
  questionTypeSnapshot: AssessmentQuestionType;
  questionOrderSnapshot: number;
  answerValueSnapshot: unknown;
  answerDisplayEnSnapshot: string;
  answerDisplayArSnapshot: string;
  pointsAwarded: number;
}

export interface AssessmentSubmission {
  id: number;
  sectionId: number | null;
  classificationId: number | null;
  companyName: string;
  contactPersonName: string;
  email: string;
  phone: string | null;
  sectionTitleEnSnapshot: string;
  sectionTitleArSnapshot: string;
  classificationNameEnSnapshot: string | null;
  classificationNameArSnapshot: string | null;
  totalScore: number;
  status: AssessmentSubmissionStatus;
  createdAt: string;
  updatedAt: string;
  answers?: AssessmentAnswerSnapshot[];
}

export interface PricingPackageFeature {
  id: number;
  packageId?: number;
  type: string;
  textEn: string;
  textAr: string;
  displayOrder: number;
  isActive: boolean;
}

export interface PricingPackage {
  id: number;
  groupId: number;
  nameEn: string;
  nameAr: string;
  descriptionEn: string | null;
  descriptionAr: string | null;
  currencyCode: string;
  monthlyPrice: string;
  monthlyPriceFrom: boolean;
  annualPrice: string | null;
  annualPriceFrom: boolean;
  transactionLimitEn: string | null;
  transactionLimitAr: string | null;
  employeeLimitEn: string | null;
  employeeLimitAr: string | null;
  summaryEn: string | null;
  summaryAr: string | null;
  featuresIntroEn: string | null;
  featuresIntroAr: string | null;
  priceNoteEn: string | null;
  priceNoteAr: string | null;
  displayOrder: number;
  isActive: boolean;
  features: PricingPackageFeature[];
}

export interface PricingPackageGroup {
  id: number;
  marketId: number;
  code: string;
  titleEn: string | null;
  titleAr: string | null;
  descriptionEn: string | null;
  descriptionAr: string | null;
  monthlyLabelEn: string | null;
  monthlyLabelAr: string | null;
  annualLabelEn: string | null;
  annualLabelAr: string | null;
  pricingNoteEn: string | null;
  pricingNoteAr: string | null;
  annualDiscountPercent: string | null;
  displayOrder: number;
  isActive: boolean;
  packages: PricingPackage[];
}

export interface PricingContentItem {
  id: number;
  sectionId?: number;
  textEn: string;
  textAr: string;
  displayOrder: number;
  isActive: boolean;
}

export interface PricingContentSection {
  id: number;
  marketId: number;
  type: string;
  titleEn: string | null;
  titleAr: string | null;
  bodyEn: string | null;
  bodyAr: string | null;
  displayOrder: number;
  isActive: boolean;
  items: PricingContentItem[];
}

export interface PricingMarket {
  id: number;
  countryCode: string;
  countryNameEn: string;
  countryNameAr: string;
  currencyCode: string;
  isDefault?: boolean;
  displayOrder?: number;
  isActive?: boolean;
  groups?: PricingPackageGroup[];
  contentSections?: PricingContentSection[];
}

export interface PricingLocation {
  countryCode: string | null;
  detectedCountryCode: string | null;
  source: "development_override" | "cloudflare" | "unsupported";
  detectedCountrySupported: boolean;
}

export interface TrainingApplication {
  id: number;
  fullName: string;
  phone: string;
  email: string;
  universityMajor: string;
  studyYear: string;
  motivation: string | null;
  cvFilename: string;
  cvOriginalName: string;
  cvSize: number;
  status: ApplicationStatus;
  createdAt: string;
}
