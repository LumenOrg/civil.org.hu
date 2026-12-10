import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, expect, it } from 'vitest';
import { useNearPosition } from './useNearPosition';

const originalGeolocation = Object.getOwnPropertyDescriptor(navigator, 'geolocation');
afterEach(() => {
  if (originalGeolocation) Object.defineProperty(navigator, 'geolocation', originalGeolocation);
  else Reflect.deleteProperty(navigator, 'geolocation');
});

it('requests only after an action, keeps coordinates in component state, and clears on denial', async () => {
  let success: PositionCallback | undefined;
  let failure: PositionErrorCallback | undefined;
  let requests = 0;
  Object.defineProperty(navigator, 'geolocation', { configurable: true, value: {
    getCurrentPosition: (onSuccess: PositionCallback, onFailure: PositionErrorCallback) => {
      requests += 1;
      success = onSuccess;
      failure = onFailure;
    },
  } });
  const host = document.createElement('div');
  document.body.append(host);
  const root = createRoot(host);
  function Probe() {
    const near = useNearPosition();
    return createElement('div', null,
      createElement('span', null, `${near.status}:${near.position?.latitude ?? 'none'}`),
      createElement('button', { onClick: () => near.request(() => {}) }, 'Locate'),
      createElement('button', { onClick: near.clear }, 'Clear'));
  }
  await act(async () => root.render(createElement(Probe)));
  expect(requests).toBe(0);
  await act(async () => host.querySelector<HTMLButtonElement>('button')?.click());
  expect(requests).toBe(1);
  await act(async () => success?.({ coords: { latitude: 46.472, longitude: 19.979 } } as GeolocationPosition));
  expect(host.textContent).toContain('idle:46.472');
  expect(`${location.href}${JSON.stringify(localStorage)}${JSON.stringify(sessionStorage)}${document.cookie}`).not.toContain('46.472');
  await act(async () => host.querySelectorAll<HTMLButtonElement>('button')[0]?.click());
  await act(async () => failure?.({ code: 1 } as GeolocationPositionError));
  expect(host.textContent).toContain('denied:none');
  await act(async () => root.unmount());
  host.remove();
});
