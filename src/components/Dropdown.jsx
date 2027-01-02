import * as Popover from '@radix-ui/react-popover';
import { useEffect, useId, useState } from 'react';
import { Check, ChevronDown, Search } from 'lucide-react';
import './dropdown.css';

function normalize(text) {
  return text.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

export default function Dropdown({ title, options, value, onChange, empty = title, trigger, menuClass = '', searchable = true }) {
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [highlight, setHighlight] = useState(null);
  const selected = options.find(([key]) => key === value);
  const term = normalize(query);
  const choices = empty === null ? options : [['', empty], ...options];
  const results = open ? choices.filter(([, label, , text = label]) =>
    normalize(text).includes(term)) : [];
  const enabled = results.filter(([, , disabled]) => !disabled).map(([key]) => key);
  const active = enabled.includes(highlight) ? highlight : enabled[0];
  const index = results.findIndex(([key]) => key === active);
  const activeId = index >= 0 ? listId + '-' + index : undefined;

  useEffect(() => {
    if (activeId) document.getElementById(activeId)?.scrollIntoView({ block: 'nearest' });
  }, [activeId, query]);

  function toggle(next) {
    setOpen(next);
    setQuery('');
    setHighlight(value);
  }

  function select(key) {
    toggle(false);
    onChange(key);
  }

  function navigate(event) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === 'Enter' || (!searchable && event.key === ' ')) {
      event.preventDefault();
      if (active !== undefined) select(active);
    } else if (enabled.length && ['ArrowUp', 'ArrowDown'].includes(event.key)) {
      event.preventDefault();
      const step = event.key === 'ArrowDown' ? 1 : -1;
      setHighlight(enabled[(enabled.indexOf(active) + step + enabled.length) % enabled.length]);
    }
  }

  return (
    <Popover.Root open={open} onOpenChange={toggle}>
      <Popover.Trigger className="filter-trigger" aria-label={title} data-active={!!value}
        onKeyDown={event => {
          if (event.key === 'ArrowDown') {
            event.preventDefault();
            toggle(true);
          }
        }}>
        <span>{trigger ?? selected?.[1] ?? empty}</span>
        <ChevronDown size={16} aria-hidden="true" />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content className={`filter-menu ${menuClass}`} aria-label={title} sideOffset={6} collisionPadding={12}>
          {searchable && (
            <div className="filter-search">
              <Search size={16} aria-hidden="true" />
              <input role="combobox" aria-label={'Search ' + title} placeholder="Search…"
                autoComplete="off" aria-autocomplete="list" aria-expanded="true"
                aria-controls={listId} aria-activedescendant={activeId} value={query}
                onChange={event => { setQuery(event.target.value); setHighlight(null); }}
                onKeyDown={navigate} />
            </div>
          )}
          <div id={listId} role="listbox" aria-label={title} className="filter-results"
            tabIndex={searchable ? undefined : 0}
            aria-activedescendant={searchable ? undefined : activeId}
            onKeyDown={searchable ? undefined : navigate}>
            {results.map(([key, label, disabled], i) => (
              <div key={key} id={listId + '-' + i} role="option" className="filter-option"
                aria-selected={key === value} aria-disabled={!!disabled}
                data-highlighted={key === active || undefined}
                onMouseDown={event => event.preventDefault()}
                onClick={() => { if (!disabled) select(key); }}>
                <span>{label}</span>
                {key === value && <Check size={16} aria-hidden="true" />}
              </div>
            ))}
          </div>
          {!results.length && <div className="filter-empty" role="status">No matches found</div>}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
