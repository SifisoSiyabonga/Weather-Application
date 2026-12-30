import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useId, useState } from 'react';
import { searchPlaces } from '../api/places';
import { useDebounced } from '../hooks/useDebounced';
import type { Place } from '../types';

const placesQuery = (term: string) => ({
  queryKey: ['places', term.toLowerCase()],
  queryFn: ({ signal }: { signal: AbortSignal }) => searchPlaces(term, signal),
});

export function SearchBox({ onSelect }: { onSelect: (place: Place) => void }) {
  const listId = useId();
  const client = useQueryClient();
  const [text, setText] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const typed = text.trim();
  const term = useDebounced(typed);
  const { data: places, isError } = useQuery({ ...placesQuery(term), enabled: term.length >= 2 });

  const isCurrent = term === typed && typed.length >= 2;
  const options = isCurrent ? (places ?? []) : [];
  const showList = open && options.length > 0;

  let message = '';
  if (open && isCurrent && isError) message = 'Search is not working right now. Check your connection and try again.';
  else if (open && isCurrent && places?.length === 0) message = `No place called “${typed}” was found. Check the spelling or try a bigger town nearby.`;

  function choose(place: Place) {
    onSelect(place);
    setText('');
    setOpen(false);
  }

  async function submit() {
    const option = options[active];
    if (option) return choose(option);
    if (typed.length < 2) return;
    // Enter was pressed before the suggestions arrived, so take the best match.
    setOpen(true);
    const [first] = await client.fetchQuery(placesQuery(typed)).catch(() => []);
    if (first) choose(first);
  }

  function onKeyDown(event: React.KeyboardEvent) {
    if (event.key === 'Escape') setOpen(false);
    if (!showList || (event.key !== 'ArrowDown' && event.key !== 'ArrowUp')) return;
    event.preventDefault();
    const step = event.key === 'ArrowDown' ? 1 : -1;
    setActive((active + step + options.length) % options.length);
  }

  return (
    <form className="search" role="search" onSubmit={(event) => { event.preventDefault(); void submit(); }}>
      <input
        type="text"
        role="combobox"
        aria-label="Search for a city, town, kasi or province"
        aria-expanded={showList}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={showList ? `${listId}-${active}` : undefined}
        placeholder="City, town, kasi or province"
        autoComplete="off"
        enterKeyHint="search"
        value={text}
        onChange={(event) => { setText(event.target.value); setActive(0); setOpen(true); }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={onKeyDown}
      />
      <ul id={listId} role="listbox" aria-label="Places" className="search-list" hidden={!showList}>
        {options.map((place, index) => (
          <li
            key={place.id}
            id={`${listId}-${index}`}
            role="option"
            aria-selected={index === active}
            // Keeps focus in the box, so the list does not close before the click lands.
            onMouseDown={(event) => event.preventDefault()}
            onMouseEnter={() => setActive(index)}
            onClick={() => choose(place)}
          >
            <strong>{place.name}</strong>
            <span>{place.region}</span>
          </li>
        ))}
      </ul>
      <p className="search-message" role="status">{message}</p>
    </form>
  );
}
