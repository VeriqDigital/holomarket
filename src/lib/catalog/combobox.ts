// Search text is a draft, never an implicit filter value. Exact matches use the
// catalog's canonical spelling; leaving a partial/unmatched draft keeps selection.
export function matchingChoices(options: readonly string[], text: string) {
    const query = text.trim().toLocaleLowerCase();
    return query ? options.filter(option => option.toLocaleLowerCase().includes(query)) : ['', ...options];
}

export function resolveChoice(options: readonly string[], text: string, selected: string, activeChoice?: string) {
    if (activeChoice !== undefined) return { value: activeChoice, accepted: true };
    const query = text.trim().toLocaleLowerCase();
    if (!query) return { value: '', accepted: true };
    const exact = options.find(option => option.toLocaleLowerCase() === query);
    return exact === undefined ? { value: selected, accepted: false } : { value: exact, accepted: true };
}
