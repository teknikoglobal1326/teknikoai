import { DynamicCmsPage } from '@/components/public/DynamicCmsPage';
import { getCmsMetadata, getPublishedCmsPage } from '@/services/cmsMetadata';
import { isValidCustomSlug } from '@/services/cmsPages';
import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';
export const generateMetadata = ({ params }: { params: { slug: string } }) => getCmsMetadata(params.slug);
export default async function CustomPage({ params }: { params: { slug: string } }) {
  if (!isValidCustomSlug(params.slug)) notFound();
  const page = await getPublishedCmsPage(params.slug);
  if (!page) notFound();
  return <DynamicCmsPage initialPage={page} slug={params.slug} fallbackTitle="Website Page" />;
}
