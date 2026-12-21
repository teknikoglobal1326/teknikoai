'use client';

import React, { useEffect, useRef, useState } from 'react';
import type { CmsPageDraft, CmsLayoutEditor } from '@/components/public/CmsPageLayout';
import { PREVIEW_CHANNEL, type PreviewAction, type PreviewState } from './previewProtocol';

export type PreviewMode = 'fit' | 'phone' | 'tablet' | 'desktop';

export default function WebsitePreviewFrame({ page, mode, actualSize = false, editor, onField, onElement, disabled = false }: {
  page: CmsPageDraft;
  mode: PreviewMode;
  actualSize?: boolean;
  editor?: CmsLayoutEditor;
  onField?: (field: string) => void;
  onElement?: (id: string) => void;
  disabled?: boolean;
}) {
  const outer = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [available, setAvailable] = useState(0);
  const [ready, setReady] = useState(false);
  const [retry, setRetry] = useState(0);
  const [timedOut, setTimedOut] = useState(false);
  const message: PreviewState = { channel: PREVIEW_CHANNEL, type: 'state', page, arrange: !!editor, disabled: disabled || !!editor?.disabled };
  const latest = useRef({ message, editor, onField, onElement });
  latest.current = { message, editor, onField, onElement };
  const send = () => frame.current?.contentWindow?.postMessage(latest.current.message, window.location.origin);

  useEffect(() => {
    const el = outer.current;
    if (!el) return;
    const measure = () => setAvailable(el.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const receive = (event: MessageEvent) => {
      if (event.origin !== window.location.origin || event.source !== frame.current?.contentWindow || event.data?.channel !== PREVIEW_CHANNEL) return;
      if (event.data.type === 'ready') { setReady(true); setTimedOut(false); send(); return; }
      if (event.data.type !== 'action' || latest.current.message.disabled) return;
      const action: PreviewAction = event.data.action;
      const current = latest.current;
      if (!action) return;
      if (action.kind === 'moveBlock') current.editor?.moveBlock(action.from, action.to);
      else if (action.kind === 'splitSection') current.editor?.splitSection(action.index);
      else if (action.kind === 'moveCard') current.editor?.moveCard(action.section, action.from, action.to);
      else if (action.kind === 'field' && typeof action.field === 'string') current.onField?.(action.field);
      else if (action.kind === 'element' && typeof action.id === 'string') current.onElement?.(action.id);
    };
    window.addEventListener('message', receive);
    return () => window.removeEventListener('message', receive);
  }, []);
  useEffect(() => { if (ready) send(); }, [page, !!editor, editor?.disabled, disabled, ready]);
  useEffect(() => {
    if (ready) return;
    const timer = window.setTimeout(() => setTimedOut(true), 15000);
    return () => window.clearTimeout(timer);
  }, [ready, retry]);

  const width = mode === 'desktop' ? 1440 : mode === 'tablet' ? 800 : mode === 'phone' ? 390 : Math.max(280, available || 800);
  const height = mode === 'phone' ? 844 : mode === 'tablet' ? 1024 : 1000;
  const scale = actualSize || mode === 'fit' || !available ? 1 : Math.min(1, available / width);

  return <div ref={outer} className="w-full min-w-0">
    {!ready && <div role="status" className="mb-2 rounded border bg-white p-3 text-sm text-slate-600">
      {timedOut ? <>The website preview has not connected yet. <button type="button" className="text-blue-700 underline" onClick={() => { setReady(false); setTimedOut(false); setRetry(n => n + 1); }}>Retry preview</button></> : 'Loading actual website design…'}
    </div>}
    <div className="relative mx-auto overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm" style={{ width: width * scale, height: height * scale }}>
      <iframe key={retry} ref={frame} title="Actual website preview" src="/cms-editor/preview" onLoad={send} style={{ display: 'block', border: 0, width, height, transform: `scale(${scale})`, transformOrigin: 'top left' }} />
    </div>
  </div>;
}
