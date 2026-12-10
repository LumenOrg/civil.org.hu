import { events } from './events';
import { organizations } from './organizations';
import { validateCatalog } from './loadCatalog';

// Importing any static route validates the complete catalog before routes are generated.
export const staticCatalog = validateCatalog({ organizations, events });
