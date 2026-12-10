import { useRef } from 'react';

let nextId = 0;

/**
 * Generates a stable unique id for the component instance.
 * Compatible with React 16/17 (does not rely on React 18 `useId`).
 */
export function useId(prefix = 'uui-id'): string {
    const idRef = useRef<string | undefined>(undefined);
    if (idRef.current === undefined) {
        idRef.current = `${prefix}-${(nextId++).toString(36)}`;
    }
    return idRef.current;
}
