import { renderHook } from '@epam/uui-test-utils';
import { useId } from '../useId';

describe('useId', () => {
    it('should return a stable id across re-renders', () => {
        const { result, rerender } = renderHook(() => useId());
        const first = result.current;

        rerender();

        expect(result.current).toBe(first);
    });

    it('should return different ids for different hook instances', () => {
        const { result: first } = renderHook(() => useId());
        const { result: second } = renderHook(() => useId());

        expect(first.current).not.toBe(second.current);
    });

    it('should use the default uui-id prefix', () => {
        const { result } = renderHook(() => useId());

        expect(result.current.startsWith('uui-id-')).toBe(true);
    });

    it('should use the provided prefix', () => {
        const { result } = renderHook(() => useId('accordion'));

        expect(result.current.startsWith('accordion-')).toBe(true);
    });
});
