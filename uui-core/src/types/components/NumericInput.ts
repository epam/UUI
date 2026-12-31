export interface NumericInputCoreProps {
    /** Maximum value (default is Number.MAX_SAFE_INTEGER) */
    max?: number;

    /**
     * Minimum value (default is 0)
     * @default 0
     */
    min?: number;

    /**
     * Increase/decrease step on up/down icons clicks and up/down arrow keys.
     * Can be set to 'any' (as supported by the native number input) to allow any value;
     * in that case the up/down handlers fall back to a step of 1.
     */
    step?: number | 'any';

    /** HTML ID */
    id?: string;
}
