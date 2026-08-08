export interface ImageRecord {
  id: number;
  filename: string;
  url: string;
  fileType: string | null;
  fileSize: number | null;
  uploadedById: number;
  createdAt: string;
}

export type PageHeroKey = "HOME" | "ABOUT" | "SERVICES" | "PROJECTS" | "REPORTING" | "CAREERS" | "CONTACT";

export interface PageHero {
  id: number;
  page: PageHeroKey;
  mediaId: number | null;
  media?: ImageRecord | null;
  updatedAt: string;
}

export interface Service {
  id: number;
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
