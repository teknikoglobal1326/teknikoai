import { notFound } from 'next/navigation';
import { getCmsMetadata, getPublishedCmsPage } from '@/services/cmsMetadata';
import { DynamicCmsPage } from '@/components/public/DynamicCmsPage';

export const dynamic = 'force-dynamic';
export const generateMetadata = ({ params }: { params: { slug: string } }) => getCmsMetadata(params.slug);

export default async function CustomSlugPage({ params }: { params: { slug: string } }) {
  const page = await getPublishedCmsPage(params.slug);
  if (!page) notFound();
  return <DynamicCmsPage initialPage={page} slug={params.slug} fallbackTitle="Institute Page" />;
}
