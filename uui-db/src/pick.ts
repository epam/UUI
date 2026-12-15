export function pick<T extends object>(obj: T | null | undefined, keys: PropertyKey | PropertyKey[]): Partial<T> {
    if (obj == null) {
        return {};
    }
    const keyList = Array.isArray(keys) ? keys : [keys];
    return Object.fromEntries(
        keyList.filter((key) => key in obj).map((key) => [key, (obj as any)[key]]),
    ) as Partial<T>;
}
