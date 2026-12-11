import { getCmsMetadata } from '@/services/cmsMetadata';
import { DynamicCmsPage } from '@/components/public/DynamicCmsPage';

export const dynamic = 'force-dynamic';
export const generateMetadata = () => getCmsMetadata('infrastructure');

export default function InfrastructurePage() {
  return <DynamicCmsPage slug="infrastructure" fallbackTitle="Our Infrastructure & Computer Labs" />;
}
