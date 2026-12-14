import { closestTargetParentByCondition } from '../events';

describe('closestTargetParentByCondition', () => {
    afterEach(() => {
        document.body.innerHTML = '';
    });

    it('should find matching parent when event.target is an Element', () => {
        const popper = document.createElement('div');
        popper.className = 'uui-popper';
        const child = document.createElement('span');
        popper.appendChild(child);
        document.body.appendChild(popper);

        const event = new MouseEvent('click', { bubbles: true });
        Object.defineProperty(event, 'target', { value: child });

        expect(closestTargetParentByCondition(event, '.uui-popper')).toBe(popper);
    });

    it('should find matching parent when event.target is a Text node', () => {
        const popper = document.createElement('div');
        popper.className = 'uui-popper';
        const textNode = document.createTextNode('editable text');
        popper.appendChild(textNode);
        document.body.appendChild(popper);

        const event = new MouseEvent('click', { bubbles: true });
        Object.defineProperty(event, 'target', { value: textNode });

        expect(() => closestTargetParentByCondition(event, '.uui-popper')).not.toThrow();
        expect(closestTargetParentByCondition(event, '.uui-popper')).toBe(popper);
    });

    it('should return null when target is null', () => {
        const event = new MouseEvent('click', { bubbles: true });
        Object.defineProperty(event, 'target', { value: null });

        expect(closestTargetParentByCondition(event, '.uui-popper')).toBeNull();
    });
});
