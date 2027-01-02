import * as Select from '@radix-ui/react-select';
import { Check, ChevronDown } from 'lucide-react';
import './dropdown.css';

export default function Dropdown({ title, options, value, onChange, empty = title, trigger }) {
  return (
    <Select.Root value={value || 'all'} onValueChange={key => onChange(key === 'all' ? '' : key)}>
      <Select.Trigger className="filter-trigger" aria-label={title} data-active={!!value}>
        <Select.Value>{trigger}</Select.Value>
        <Select.Icon asChild><ChevronDown size={16} /></Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Content className="filter-menu" position="popper" sideOffset={6} collisionPadding={12}>
          <Select.Viewport>
            {[['all', empty], ...options].map(([key, label, disabled]) => (
              <Select.Item disabled={disabled} key={key} value={key} className="filter-option">
                <Select.ItemText>{label}</Select.ItemText>
                <Select.ItemIndicator><Check size={16} /></Select.ItemIndicator>
              </Select.Item>
            ))}
          </Select.Viewport>
        </Select.Content>
      </Select.Portal>
    </Select.Root>
  );
}
