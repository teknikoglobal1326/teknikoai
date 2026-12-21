'use client';

import React from 'react';
import { PublicShell } from './PublicShell';
import { CmsPageLayout, type CmsPageDraft, type CmsLayoutEditor } from './CmsPageLayout';
import { VisualPageRenderer, isVisualDesign } from '@/components/page-builder/VisualRenderer';

export function CmsPageContent({ page, editor, ctaHref, ctaLabel }: {
  page: CmsPageDraft;
  editor?: CmsLayoutEditor;
  ctaHref?: string;
  ctaLabel?: string;
}) {
  const careers = page.slug === 'careers';
  return isVisualDesign(page.visualDesign) && !page.visualDesign.legacyAppearance
    ? <VisualPageRenderer design={page.visualDesign} />
    : <CmsPageLayout page={page} editor={editor} ctaHref={ctaHref ?? (careers ? '/contact' : '/admission')} ctaLabel={ctaLabel ?? (careers ? 'Contact HR Team' : 'Apply for Admission')} />;
}

/** The same shell and content used by a published page, without a published-page API request. */
export function CmsPageView({ page, editor }: { page: CmsPageDraft; editor?: CmsLayoutEditor }) {
  return <PublicShell><CmsPageContent page={page} editor={editor}/></PublicShell>;
}
