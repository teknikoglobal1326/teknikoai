import { getCmsMetadata } from '@/services/cmsMetadata';
import { DynamicCmsPage } from '@/components/public/DynamicCmsPage';

export const dynamic = 'force-dynamic';
export const generateMetadata = () => getCmsMetadata('about');

export default function AboutPage() {
  return <DynamicCmsPage slug="about" fallbackTitle="About Our Institute" />;
}
