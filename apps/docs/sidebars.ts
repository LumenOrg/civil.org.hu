import type {SidebarsConfig} from '@docusaurus/plugin-content-docs';
const sidebars: SidebarsConfig = {docs: [
  {type: 'category', label: 'Getting started', items: ['index']},
  {type: 'category', label: 'Architecture', items: ['architecture', 'decision']},
  {type: 'category', label: 'Domain', items: ['domain']},
  {type: 'category', label: 'Development', items: ['development']},
  {type: 'category', label: 'AI-assisted engineering', items: ['ai']},
  {type: 'category', label: 'Operations', items: ['operations']},
]};
export default sidebars;
