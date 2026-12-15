import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// Approved public route matrix from specs/007-static-first-isr-cache/data-model.md.
// The homepage and event SSR transitions are explicitly deferred to T016 and T019.
const policies = [
  { routeFamily: '/', file: 'index.tsx', generation: 'build snapshot', freshnessSeconds: 900, initialPaths: null, negativeFreshnessSeconds: null, pending: 'T016' },
  { routeFamily: '/search', file: 'search.tsx', generation: 'first-request static', freshnessSeconds: null, initialPaths: null, negativeFreshnessSeconds: null },
  { routeFamily: '/o/[slug]', file: 'o/[slug].tsx', generation: 'ISR', freshnessSeconds: 3600, initialPaths: 0, negativeFreshnessSeconds: 60 },
  { routeFamily: '/e/[slug]', file: 'e/[slug].tsx', generation: 'ISR', freshnessSeconds: 900, initialPaths: 0, negativeFreshnessSeconds: 60, pending: 'T019' },
  { routeFamily: 'native 404', file: '404.tsx', generation: 'dynamic exception', freshnessSeconds: null, initialPaths: null, negativeFreshnessSeconds: null },
] as const;

const pageSource = (file: string) => readFileSync(join(process.cwd(), 'pages', file), 'utf8');

describe('approved public rendering policy', () => {
  it('covers every public page exactly once', () => {
    const publicFiles = readdirSync(join(process.cwd(), 'pages'), { recursive: true })
      .filter((file): file is string => typeof file === 'string' && file.endsWith('.tsx'))
      .filter((file) => !file.startsWith('_') && !file.startsWith('api/'))
      .sort();
    expect(policies.map(({ file }) => file).sort()).toEqual(publicFiles);
  });

  for (const policy of policies) {
    it(`${policy.routeFamily}: ${policy.generation}`, () => {
      const source = pageSource(policy.file);
      expect(source).not.toMatch(/export\s+(?:const|function)\s+getInitialProps\b/);
      if (policy.generation === 'dynamic exception') {
        expect(source).not.toMatch(/export\s+(?:const|function)\s+get(?:ServerSide|Static)Props\b/);
        return;
      }
      if ('pending' in policy && policy.pending === 'T019' && /export\s+const\s+getServerSideProps\b/.test(source)) {
        expect(source).toMatch(/export\s+const\s+getServerSideProps\b/);
        return;
      }
      expect(source).not.toMatch(/export\s+(?:const|function)\s+getServerSideProps\b/);
      expect(source).toMatch(/export\s+const\s+getStaticProps\b/);
      if (policy.initialPaths === 0) {
        expect(source).toMatch(/export\s+const\s+getStaticPaths\b/);
        expect(source).toMatch(/paths:\s*\[\s*\]/);
        expect(source).toMatch(/fallback:\s*['"]blocking['"]/);
      }
      if (policy.negativeFreshnessSeconds !== null) {
        expect(source).toMatch(new RegExp(`notFound:\\s*true,\\s*revalidate:\\s*${policy.negativeFreshnessSeconds}\\b`));
      }
      if (policy.freshnessSeconds !== null && !('pending' in policy && policy.pending === 'T016' && !/revalidate:/.test(source))) {
        expect(source).toMatch(new RegExp(`revalidate:[^,}]*\\b${policy.freshnessSeconds}\\b`));
      }
    });
  }
});
