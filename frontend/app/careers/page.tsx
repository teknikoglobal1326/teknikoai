import { DynamicCmsPage } from '@/components/public/DynamicCmsPage';

export default function CareersPage() {
  return <DynamicCmsPage slug="careers" fallbackTitle="Career Opportunities" ctaHref="/contact" ctaLabel="Contact HR Team" />;
}
