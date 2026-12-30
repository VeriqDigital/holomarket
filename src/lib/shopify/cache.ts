// Per-process, bounded, single-flight cache. Expired data is never served after a
// failed refresh. No persistent inventory store or stale-while-revalidate window.
export function createReadCache<T>(ttl = 60_000, capacity = 1, now = Date.now) {
    const entries = new Map<string, { value?: T; expires: number; pending?: Promise<T>; retryAt?: number }>();
    return async (key: string, read: () => Promise<T>): Promise<T> => {
        let entry = entries.get(key);
        if (entry?.pending) return entry.pending;
        if (entry?.value !== undefined && entry.expires > now()) return entry.value;
        if (entry?.retryAt && entry.retryAt > now()) throw new Error('Catalog refresh unavailable');
        if (!entry) {
            if (entries.size >= capacity) {
                const removable = [...entries].find(([, value]) => !value.pending);
                if (!removable) throw new Error('Catalog is busy');
                entries.delete(removable[0]);
            }
            entry = { expires: 0 };
            entries.set(key, entry);
        }
        const current = entry;
        current.pending = read().then(value => {
            current.value = value;
            current.expires = now() + ttl;
            current.retryAt = undefined;
            return value;
        }).catch(error => {
            current.value = undefined;
            current.expires = 0;
            current.retryAt = now() + 5_000;
            throw error;
        }).finally(() => { current.pending = undefined; });
        return current.pending;
    };
}
