export interface ContactChannel {
  type: 'email' | 'website' | 'phone';
  value: string;
}

export interface Organization {
  id: string;
  slug: string;
  name: string;
  summary: string;
  mission?: string;
  activityAreaIds: string[];
  locationId: string;
  contact: ContactChannel[];
}
