import { act, createElement } from 'react';
import { createRoot, hydrateRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { OrganizationEventSections } from '../components/OrganizationEventSections';
import { events } from '../catalog/events';
import { useCalendarDay } from './useCalendarDay';

describe('useCalendarDay', () => {
  let container: HTMLDivElement;
  let root: Root | undefined;

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date', 'setTimeout', 'clearTimeout'] });
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    container = document.createElement('div');
    document.body.append(container);
  });

  afterEach(async () => {
    if (root) await act(async () => root?.unmount());
    container.remove();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('renders the same snapshot on server and initial client render, then reconciles stale HTML', async () => {
    vi.setSystemTime(new Date('2026-12-24T22:59:00Z'));
    const view = createElement(OrganizationEventSections, {
      organizationId: 'org-kertbaratok', events: events.filter((event) => event.organizerId === 'org-kertbaratok'), referenceDay: '2026-12-24',
    });
    const html = renderToString(view);
    expect(html).toContain('Közelgő események');
    expect(html).toContain('Közösségi kertnap');
    vi.setSystemTime(new Date('2026-12-24T23:01:00Z'));
    expect(renderToString(view)).toBe(html);

    container.innerHTML = html;
    const hydrationErrors: unknown[] = [];
    await act(async () => {
      root = hydrateRoot(container, view, { onRecoverableError: (error) => hydrationErrors.push(error) });
    });
    expect(hydrationErrors).toEqual([]);
    expect(container.querySelector('[data-past-section]')?.textContent).toContain('Közösségi kertnap');
    expect(container.querySelector('[data-upcoming-section]')?.textContent ?? '').not.toContain('Közösségi kertnap');
  });

  it('updates at Budapest midnight, ignores same-day wakeups, and removes its timer and listeners', async () => {
    vi.setSystemTime(new Date('2026-12-10T22:59:59Z'));
    let renders = 0;
    function Probe() {
      renders += 1;
      return createElement('span', null, useCalendarDay('2026-12-10', 'Europe/Budapest'));
    }
    const removeDocument = vi.spyOn(document, 'removeEventListener');
    const removeWindow = vi.spyOn(window, 'removeEventListener');
    await act(async () => { root = createRoot(container); root.render(createElement(Probe)); });
    expect(container.textContent).toBe('2026-12-10');
    expect(vi.getTimerCount()).toBe(1);
    expect(renders).toBe(1);

    await act(async () => { document.dispatchEvent(new Event('visibilitychange')); });
    expect(renders).toBe(1);
    await act(async () => { vi.advanceTimersByTime(1001); });
    expect(container.textContent).toBe('2026-12-11');
    expect(renders).toBe(2);
    expect(vi.getTimerCount()).toBe(1);

    await act(async () => { root?.unmount(); });
    root = undefined;
    expect(vi.getTimerCount()).toBe(0);
    expect(removeDocument).toHaveBeenCalledWith('visibilitychange', expect.any(Function));
    expect(removeWindow).toHaveBeenCalledWith('pageshow', expect.any(Function));
    removeDocument.mockRestore();
    removeWindow.mockRestore();
  });

  it('reconciles a suspended tab when it becomes visible', async () => {
    vi.setSystemTime(new Date('2026-12-10T12:00:00Z'));
    function Probe() {
      return createElement('span', null, useCalendarDay('2026-12-10', 'Europe/Budapest'));
    }
    await act(async () => { root = createRoot(container); root.render(createElement(Probe)); });
    vi.setSystemTime(new Date('2026-12-12T12:00:00Z'));
    vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('visible');
    await act(async () => { document.dispatchEvent(new Event('visibilitychange')); });
    expect(container.textContent).toBe('2026-12-12');
    expect(vi.getTimerCount()).toBe(1);
    vi.restoreAllMocks();
  });
});
