'use client';
import { useId, useRef, useState } from 'react';

export function SearchableSelect({ name, label, options, value }: { name: string; label: string; options: string[]; value: string }) {
    const id = useId();
    const allLabel = `All ${label.toLowerCase()}${label === 'Category' ? '' : 's'}`;
    const root = useRef<HTMLDivElement>(null);
    const [selected, setSelected] = useState(value);
    const [text, setText] = useState(value);
    const [open, setOpen] = useState(false);
    const [active, setActive] = useState(0);
    const choices = ['', ...options.filter(v => v.toLocaleLowerCase().includes(text.toLocaleLowerCase()))];
    const choose = (choice: string) => { setSelected(choice); setText(choice); setOpen(false); };
    return <div className="searchable-select" ref={root} onBlur={event => {
        if (!root.current?.contains(event.relatedTarget)) { setOpen(false); setText(selected); }
    }}>
        <label htmlFor={id}>{label}</label>
        <input type="hidden" name={name} value={selected}/>
        <input id={id} role="combobox" autoComplete="off" aria-autocomplete="list" aria-expanded={open} aria-controls={`${id}-options`}
            aria-activedescendant={open ? `${id}-option-${Math.min(active, choices.length - 1)}` : undefined}
            value={text} placeholder={allLabel} onFocus={() => { setOpen(true); setActive(0); }}
            onClick={() => setOpen(true)} onChange={e => { setText(e.target.value); setOpen(true); setActive(0); }}
            onKeyDown={event => {
                if (event.key === 'Escape') { setOpen(false); setText(selected); }
                if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                    event.preventDefault(); setOpen(true);
                    setActive(i => Math.max(0, Math.min(choices.length - 1, i + (event.key === 'ArrowDown' ? 1 : -1))));
                }
                if (event.key === 'Enter' && open) { event.preventDefault(); choose(choices[Math.min(active, choices.length - 1)]); }
            }}/>
        {open && <ul id={`${id}-options`} role="listbox" aria-label={label} className="select-options">
            {choices.map((choice, index) => <li key={choice} id={`${id}-option-${index}`} role="option" aria-selected={selected === choice} data-active={active === index}
                onMouseDown={e => e.preventDefault()} onClick={() => choose(choice)}>{choice || allLabel}</li>)}
            {choices.length === 1 && text && <li role="presentation" className="select-empty">No matching values</li>}
        </ul>}
    </div>;
}
