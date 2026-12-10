import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, expect, it, vi } from 'vitest';
import { useCatalog } from './useCatalog';
import { loadCatalog } from './loadCatalog';

vi.mock('./loadCatalog', () => ({ loadCatalog: vi.fn() }));
afterEach(() => vi.resetAllMocks());

it('keeps load error separate from empty catalog and retries', async () => {
  vi.mocked(loadCatalog).mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce({ organizations: [], events: [] });
  const host = document.createElement('div');
  document.body.append(host);
  const root = createRoot(host);
  function Probe() {
    const { status, retry } = useCatalog();
    return createElement('div', null, createElement('span', null, status), createElement('button', { onClick: retry }, 'Retry'));
  }
  await act(async () => { root.render(createElement(Probe)); });
  expect(host.textContent).toContain('error');
  await act(async () => { host.querySelector('button')?.click(); });
  expect(host.textContent).toContain('ready');
  expect(loadCatalog).toHaveBeenCalledTimes(2);
  await act(async () => root.unmount());
  host.remove();
});
