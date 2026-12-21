import type { CmsPageDraft } from '@/components/public/CmsPageLayout';

export const PREVIEW_CHANNEL = 'teknikoai:cms-preview:v1';
export type PreviewAction =
  | { kind: 'moveBlock'; from: number; to: number }
  | { kind: 'splitSection'; index: number }
  | { kind: 'moveCard'; section: number; from: number; to: number }
  | { kind: 'field'; field: string }
  | { kind: 'element'; id: string };
export type PreviewState = {
  channel: typeof PREVIEW_CHANNEL;
  type: 'state';
  page: CmsPageDraft;
  arrange: boolean;
  disabled: boolean;
};
