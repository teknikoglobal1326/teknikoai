import { getCmsMetadata } from '@/services/cmsMetadata';
import { DynamicCmsPage } from '@/components/public/DynamicCmsPage';

export const dynamic = 'force-dynamic';
export const generateMetadata = () => getCmsMetadata('careers');

export default function CareersPage() {
  return <DynamicCmsPage slug="careers" fallbackTitle="Career Opportunities" ctaHref="/contact" ctaLabel="Contact HR Team" />;
}
