export interface FilterOption {
  id: string;
  name: string;
}

export interface BudgetRange {
  label: string;
  min: number;
  max: number;
}

export interface FiltersResponse {
  styles: FilterOption[];
  vendors: FilterOption[];
  budgetRanges: BudgetRange[];
}

export interface ProjectSupplier {
  id?: string;
  name: string;
  description?: string;
  specialties?: string[];
  rating?: number;
}

export type Supplier = ProjectSupplier;

export interface ProjectStory {
  inspiration?: string;
  challenges?: string;
  solutions?: string;
}

export interface ProjectSummary {
  id: string;
  slug: string;
  title: string;
  subtitle?: string;
  coverImage: string;
  supplier: ProjectSupplier;
  rating?: number;
  reviewCount?: number;
  budgetMin?: number;
  budgetMax?: number;
  styleTags?: string[];
  category?: string;
}

export interface Testimonial {
  quote: string;
  authorName: string;
  authorLocation?: string;
  rating?: number;
}

export interface ProjectTestimonial {
  text: string;
  author: string;
  rating?: number;
  location?: string;
}

export interface Material {
  name: string;
  image?: string;
}

export interface ProjectDetail extends ProjectSummary {
  images: string[];
  designConcept?: string;
  inspiration?: string;
  challenges?: string;
  solutions?: string;
  keyFeatures?: string[];
  materials?: Material[];
  testimonial?: Testimonial | null;
  testimonials?: ProjectTestimonial[];
  relatedProjects?: ProjectSummary[];
  style?: string;
  duration?: string;
  tags?: string[];
  seoTitle?: string;
  seoDescription?: string;
  seoKeywords?: string;
  seoRobots?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
}

export interface ProjectsResponse {
  data: ProjectSummary[];
  total: number;
  page: number;
  limit: number;
}

export interface ProjectsParams {
  search?: string;
  style?: string;
  vendor?: string;
  budgetMin?: number;
  budgetMax?: number;
  page?: number;
  limit?: number;
}
