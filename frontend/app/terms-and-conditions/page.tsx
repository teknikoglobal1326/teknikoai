import { getCmsMetadata } from '@/services/cmsMetadata';
import { DynamicCmsPage } from '@/components/public/DynamicCmsPage';

export const dynamic = 'force-dynamic';
export const generateMetadata = () => getCmsMetadata('terms-and-conditions');

export default function TermsPage() {
  return <DynamicCmsPage slug="terms-and-conditions" fallbackTitle="Terms and Conditions" />;
}
