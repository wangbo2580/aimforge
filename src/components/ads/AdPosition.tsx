'use client';

import { useLayoutEffect, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

// Stable breaks between complete results. Do not split forms, insert inside a
// copy control, or move a third-party node once its script has been started.
function landmark(path: string): Element | null {
  const find = (selector: string) => document.querySelector(selector);
  switch (path) {
    case '/commands': return find('main .container > header');
    case '/crosshairs': return find('#crosshair-list');
    case '/crosshairs/dot': return find('section[aria-labelledby="dot-presets"] > .grid > :nth-child(2)');
    case '/crosshairs/funny': return find('main > section.grid > article:nth-child(2)');
    case '/crosshairs/pro': return find('main .container > section:first-of-type');
    case '/tools/crosshair-generator': return find('#current-crosshair > .grid')?.previousElementSibling ?? null;
    case '/tools/sensitivity-converter': return find('#sensitivity-converter');
    case '/tools/viewmodel-generator': return find('#tool > section:first-child');
    case '/pro/donk': return find('#donk-sensitivity-converter');
    case '/guides': return find('main .container > .space-y-6 > :first-child');
  }
  if (path.startsWith('/commands/')) {
    return find('article > .prose-invert > section:first-of-type, main > section:first-of-type');
  }
  if (path.startsWith('/guides/')) {
    const intro = find('article > .prose > h2:nth-of-type(2)')?.previousElementSibling;
    return intro && intro.getBoundingClientRect().bottom + window.scrollY < 900
      ? intro : find('article > header');
  }
  // Leave timing tests, the full settings editor, and all training screens intact.
  return null;
}

export default function AdPosition({ path, children }: { path: string; children: ReactNode }) {
  const [mount, setMount] = useState<HTMLElement | null | undefined>();
  useLayoutEffect(() => {
    const after = document.documentElement.clientWidth >= 728 ? landmark(path) : null;
    if (!after?.parentElement || after.parentElement.closest('button, a, form, [hidden]') || after.matches('[hidden]')) {
      queueMicrotask(() => setMount(null));
      return;
    }
    const place = document.createElement('div');
    place.className = 'not-prose col-span-full min-w-0 w-full empty:hidden';
    place.dataset.placementBreak = 'result';
    after.after(place);
    // Keep the original position when the proposed break cannot fit the unit.
    if (after.parentElement.clientWidth < 728) {
      place.remove();
      queueMicrotask(() => setMount(null));
      return;
    }
    queueMicrotask(() => { if (place.isConnected) setMount(place); });
    return () => place.remove();
  }, [path]);
  if (mount === undefined) return null;
  return mount ? createPortal(children, mount) : children;
}
