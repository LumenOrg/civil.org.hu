import type {Config} from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';

const config: Config = {
  title: 'Civil Portal developer documentation',
  url: 'https://docs.civil.org.hu',
  baseUrl: '/',
  onBrokenLinks: 'throw',
  favicon: undefined,
  presets: [['classic', {docs: {routeBasePath: '/', sidebarPath: './sidebars.ts'}, blog: false, pages: false} satisfies Preset.Options]],
  themeConfig: {navbar: {title: 'Civil Portal', items: [{to: '/', label: 'Documentation', position: 'left'}]}} satisfies Preset.ThemeConfig,
};
export default config;
