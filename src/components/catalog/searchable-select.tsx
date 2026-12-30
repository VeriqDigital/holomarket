'use client';
import { useEffect, useId, useRef, useState } from 'react';
import { matchingChoices, resolveChoice } from '@/lib/catalog/combobox';

export function SearchableSelect({ name, label, options, value }: { name: string; label: string; options: string[]; value: string }) {
    const id = useId();
    const allLabel = `All ${label.toLowerCase()}${label === 'Category' ? '' : 's'}`;
    const root = useRef<HTMLDivElement>(null);
    const list = useRef<HTMLUListElement>(null);
    const [selected, setSelected] = useState(value);
    const [text, setText] = useState(value);
    const [open, setOpen] = useState(false);
    const [active, setActive] = useState(-1);
    const [notice, setNotice] = useState('');
    const choices = matchingChoices(options, text);
    const unmatched = text.trim() !== '' && choices.length === 0;
    const current = selected ? `“${selected}”` : allLabel;
    const choose = (choice: string) => {
        setSelected(choice); setText(choice); setOpen(false); setActive(-1);
        setNotice(`Selected: ${choice || allLabel}. Apply filters to update results.`);
    };
    const settle = () => {
        const result = resolveChoice(options, text, selected, open && active >= 0 ? choices[active] : undefined);
        if (result.accepted) choose(result.value);
        else {
            setText(selected); setOpen(false); setActive(-1);
            setNotice(`“${text}” was not selected. Kept ${current}.`);
        }
    };
    useEffect(() => {
        if (open && active >= 0) (list.current?.children[active] as HTMLElement | undefined)?.scrollIntoView({ block: 'nearest' });
    }, [active, open]);
    const help = text !== selected
        ? notice || (unmatched ? `No matching ${label.toLowerCase()}s. Choose an available option or press Escape to keep ${current}.`
            : `Search text only. Use Arrow keys and Enter to choose. Tab accepts a highlighted or exact match; otherwise keeps ${current}.`)
        : notice || `Selected: ${selected || allLabel}. Type to search, then choose an option.`;
    return <div className="searchable-select" ref={root} onBlur={event => {
        if (!root.current?.contains(event.relatedTarget)) settle();
    }}>
        <label htmlFor={id}>{label}</label>
        <input type="hidden" name={name} value={selected}/>
        <input id={id} role="combobox" autoComplete="off" aria-autocomplete="list" aria-expanded={open} aria-controls={`${id}-options`}
            aria-describedby={`${id}-help`} aria-invalid={unmatched || undefined}
            aria-activedescendant={open && active >= 0 ? `${id}-option-${active}` : undefined}
            value={text} placeholder={allLabel} onFocus={() => { setOpen(true); setActive(-1); }}
            onClick={() => setOpen(true)} onChange={e => { setText(e.target.value); setOpen(true); setActive(-1); setNotice(''); }}
            onKeyDown={event => {
                if (event.nativeEvent.isComposing) return;
                if (event.key === 'Escape') {
                    event.preventDefault(); setOpen(false); setText(selected); setActive(-1); setNotice(`Selection unchanged: ${current}.`);
                }
                if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                    event.preventDefault(); setOpen(true);
                    const step = event.key === 'ArrowDown' ? 1 : -1;
                    setActive(index => {
                        if (!choices.length) return -1;
                        if (index < 0) return step === 1 ? 0 : choices.length - 1;
                        return Math.max(0, Math.min(choices.length - 1, index + step));
                    });
                }
                // Tab moves focus normally; onBlur resolves its draft once.
                if (event.key === 'Enter' && open) {
                    event.preventDefault();
                    const result = resolveChoice(options, text, selected, active >= 0 ? choices[active] : undefined);
                    if (result.accepted) choose(result.value);
                    else setNotice('Choose an available option before applying this filter.');
                }
            }}/>
        <p id={`${id}-help`} className="combobox-help" aria-live="polite">{help}</p>
        {open && <ul ref={list} id={`${id}-options`} role="listbox" aria-label={label} className="select-options">
            {choices.map((choice, index) => <li key={choice} id={`${id}-option-${index}`} role="option" aria-selected={selected === choice} data-active={active === index}
                onMouseDown={e => e.preventDefault()} onClick={() => choose(choice)}>{choice || allLabel}</li>)}
            {!choices.length && <li role="presentation" className="select-empty">No matching values</li>}
        </ul>}
    </div>;
}
