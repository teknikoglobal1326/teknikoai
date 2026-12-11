import { getCmsMetadata } from '@/services/cmsMetadata';
import { DynamicCmsPage } from '@/components/public/DynamicCmsPage';

export const dynamic = 'force-dynamic';
export const generateMetadata = () => getCmsMetadata('projects');

export default function ProjectsPage() {
  return <DynamicCmsPage slug="projects" fallbackTitle="Student Projects Showcase" />;
}
