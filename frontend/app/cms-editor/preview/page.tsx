'use client';

import React, { useEffect, useState } from 'react';
import { CmsPageView } from '@/components/public/CmsPageView';
import { PREVIEW_CHANNEL, type PreviewState, type PreviewAction } from '@/components/page-builder/previewProtocol';

/** This route never loads or publishes a draft. The parent editor supplies it in memory. */
export default function CmsPreviewPage() {
  const [state, setState] = useState<PreviewState | null>(null);
  const send = (action: PreviewAction) => {
    if (window.parent !== window) window.parent.postMessage({ channel: PREVIEW_CHANNEL, type: 'action', action }, window.location.origin);
  };
  useEffect(() => {
    if (window.parent === window) return;
    let connected = false;
    const announce = () => window.parent.postMessage({ channel: PREVIEW_CHANNEL, type: 'ready' }, window.location.origin);
    const receive = (event: MessageEvent) => {
      if (event.origin !== window.location.origin || event.source !== window.parent) return;
      if (event.data?.channel === PREVIEW_CHANNEL && event.data.type === 'state' && event.data.page && Array.isArray(event.data.page.sections)) {
        setState(event.data);
        if (!connected) { connected = true; announce(); }
      }
    };
    window.addEventListener('message', receive);
    announce();
    const timer = window.setInterval(() => { if (!connected) announce(); }, 1000);
    return () => { window.clearInterval(timer); window.removeEventListener('message', receive); };
  }, []);

  if (!state) return <div className="p-8 text-center text-slate-600">Waiting for the page editor…</div>;
  const editor = state.arrange ? {
    disabled: state.disabled,
    moveBlock: (from: number, to: number) => send({ kind: 'moveBlock', from, to }),
    splitSection: (index: number) => send({ kind: 'splitSection', index }),
    moveCard: (section: number, from: number, to: number) => send({ kind: 'moveCard', section, from, to }),
  } : undefined;

  return <div onClickCapture={event => {
    const element = event.target instanceof Element ? event.target : null;
    if (!element) return;
    // Navigation and submissions cannot take the editor away from the active draft.
    if (element.closest('a')) { event.preventDefault(); event.stopPropagation(); }
    if (state.disabled || state.arrange) return;
    const field = element.closest<HTMLElement>('[data-cms-field]')?.dataset.cmsField;
    const id = element.closest<HTMLElement>('[data-visual-id]')?.dataset.visualId;
    if (field) send({ kind: 'field', field });
    else if (id) send({ kind: 'element', id });
  }} onSubmitCapture={event => { event.preventDefault(); event.stopPropagation(); }}>
    <CmsPageView page={state.page} editor={editor} />
  </div>;
}
