import { getCmsMetadata } from '@/services/cmsMetadata';
import { DynamicCmsPage } from '@/components/public/DynamicCmsPage';

export const dynamic = 'force-dynamic';
export const generateMetadata = () => getCmsMetadata('privacy-policy');

export default function PrivacyPolicyPage() {
  return <DynamicCmsPage slug="privacy-policy" fallbackTitle="Privacy Policy" />;
}
