import { DynamicCmsPage } from '@/components/public/DynamicCmsPage';

export default function CustomSlugPage({ params }: { params: { slug: string } }) {
  return <DynamicCmsPage slug={params.slug} fallbackTitle="Institute Page" />;
}
