'use client';

import { useState } from 'react';
import { SearchSentence } from './SearchSentence';
import { serializeSearchCriteria, type SearchCriteria } from '../search/criteria';

export function HomeSearch() {
  const [criteria, setCriteria] = useState<SearchCriteria>({ type: 'organizations', topic: '', place: 'anywhere' });
  return <SearchSentence contentType={criteria.type} topic={criteria.topic} locationChoice={criteria.place}
    onContentTypeChange={(type) => setCriteria((current) => ({ ...current, type }))}
    onTopicChange={(topic) => setCriteria((current) => ({ ...current, topic }))}
    onLocationChange={(place) => setCriteria((current) => ({ ...current, place }))}
    onSearch={() => { window.location.href = `/search${serializeSearchCriteria(criteria) ? `?${serializeSearchCriteria(criteria)}` : ''}`; }}
    eventEnabled nearEnabled />;
}
