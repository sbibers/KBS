export interface Role {
  id: number;
  name: string;
  createdAt: string;
}

export interface Admin {
  id: number;
  name: string;
  email: string;
  createdAt?: string;
  updatedAt?: string;
  role?: Role;
}

export interface ImageRecord {
  id: number;
  filename: string;
  url: string;
  fileType: string | null;
  fileSize: number | null;
  uploadedById: number;
  createdAt: string;
}

export interface Service {
  id: number;
  titleEn: string;
  titleAr: string;
  descriptionEn: string;
  descriptionAr: string;
  imageId: number | null;
  image?: ImageRecord | null;
  status: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectCategory {
  id: number;
  nameEn: string;
  nameAr: string;
  createdAt: string;
}

export interface Project {
  id: number;
  categoryId: number;
  category?: ProjectCategory;
  titleEn: string;
  titleAr: string;
  descriptionEn: string;
  descriptionAr: string;
  imageId: number | null;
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

export interface Section {
  id: number;
  name: string;
  titleEn: string;
  titleAr: string;
  contentEn: string;
  contentAr: string;
  imageId: number | null;
  image?: ImageRecord | null;
  status: boolean;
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
