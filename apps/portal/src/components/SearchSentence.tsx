import { useEffect, useState, type FormEvent } from 'react';
import { Button, ComboBox, Select, SelectItem } from '@carbon/react';
import { locations } from '../catalog/locations';
import { topics } from '../catalog/topics';
import { normalize } from '../search/normalize';

type ContentType = 'organizations' | 'events';
type LocationOption = { id: string; label: string };
const anywhere: LocationOption = { id: 'anywhere', label: 'Bárhol' };

export interface SearchSentenceProps {
  contentType: ContentType;
  topic: string;
  locationChoice: string;
  onContentTypeChange: (value: ContentType) => void;
  onTopicChange: (value: string) => void;
  onLocationChange: (value: string) => void;
  onSearch: () => void;
  eventEnabled?: boolean;
  nearEnabled?: boolean;
}

export function SearchSentence({
  contentType, topic, locationChoice, onContentTypeChange, onTopicChange,
  onLocationChange, onSearch, eventEnabled = false, nearEnabled = false,
}: SearchSentenceProps) {
  const [locationInput, setLocationInput] = useState('Bárhol');
  const [locationError, setLocationError] = useState(false);
  const options: LocationOption[] = [anywhere, ...(nearEnabled ? [{ id: 'near', label: 'A közelemben' }] : []), ...locations];
  const selectedLocation = options.find((item) => item.id === locationChoice) ?? anywhere;
  const selectedTopic = topics.find((item) => item.label === topic) ?? null;
  useEffect(() => { setLocationInput(selectedLocation.label); }, [selectedLocation.label]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (locationError || (locationInput.trim() && locationInput !== selectedLocation.label)) {
      setLocationError(true);
      return;
    }
    setLocationError(false);
    onSearch();
  }

  return <section className="search-panel" aria-labelledby="search-heading">
    <h2 id="search-heading">Keress a közösségek között</h2>
    <form className="search-sentence" onSubmit={submit}>
      <span className="sentence-word">Mutasd azokat a</span>
      <div className="sentence-control">
        <Select id="content-type" labelText="Mit keresel?" value={contentType} onChange={(event) => onContentTypeChange(event.target.value === 'events' ? 'events' : 'organizations')}>
          <SelectItem value="organizations" text="szervezeteket" />
          <SelectItem value="events" text="eseményeket" disabled={!eventEnabled} />
        </Select>
      </div>
      <span className="sentence-word">amik a(z)</span>
      <div className="sentence-control topic">
        <ComboBox id="topic" titleText="Téma" aria-label="Téma" items={topics}
          selectedItem={selectedTopic} itemToString={(item) => item?.label ?? ''}
          shouldFilterItem={({ item, inputValue }) => !inputValue || normalize(item.label).includes(normalize(inputValue))}
          allowCustomValue placeholder="bármilyen témához"
          onInputChange={(value) => onTopicChange(value)}
          onChange={({ selectedItem, inputValue }) => onTopicChange(selectedItem?.label ?? inputValue ?? '')} />
      </div>
      <span className="sentence-word">kapcsolódnak</span>
      <div className="sentence-control">
        <ComboBox id="location" titleText="Hely" aria-label="Hely" items={options}
          selectedItem={selectedLocation} itemToString={(item) => item?.label ?? ''}
          shouldFilterItem={({ item, inputValue }) => !inputValue || inputValue === selectedLocation.label || normalize(item.label).includes(normalize(inputValue))}
          placeholder="Válassz helyet" invalid={locationError}
          invalidText="Válassz helyet a listából."
          onInputChange={(value) => {
            setLocationInput(value);
            if (!value.trim()) setLocationError(false);
            else if (value !== selectedLocation.label) {
              setLocationError(!options.some((item) => normalize(item.label).includes(normalize(value))));
            }
          }}
          onBlur={(event) => {
            const value = event.currentTarget.value.trim();
            if (value && value !== selectedLocation.label) setLocationError(true);
          }}
          onChange={({ selectedItem }) => {
            if (selectedItem) {
              setLocationInput(selectedItem.label);
              setLocationError(false);
              onLocationChange(selectedItem.id);
            }
          }} />
      </div>
      <span className="sentence-word">.</span>
      <div className="sentence-action"><Button type="submit">Találatok megtekintése</Button></div>
    </form>
    <p className="search-hint">A helyek listájában kisebb városok és nagyvárosi kerületek is szerepelnek. {nearEnabled ? 'A közelemben keresés a helyek közelítő középpontját használja.' : 'A közelemben lehetőség a következő bemutató lépésben lesz elérhető.'}</p>
  </section>;
}
