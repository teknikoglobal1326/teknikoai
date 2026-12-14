import { getCmsMetadata } from '@/services/cmsMetadata';
import { DynamicCmsPage } from '@/components/public/DynamicCmsPage';

export const dynamic = 'force-dynamic';
export const generateMetadata = () => getCmsMetadata('faqs');

export default function FaqsPage() {
  return <DynamicCmsPage slug="faqs" fallbackTitle="Frequently Asked Questions" />;
}
