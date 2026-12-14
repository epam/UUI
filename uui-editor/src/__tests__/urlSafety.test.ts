/* eslint-disable no-script-url -- test fixtures intentionally contain unsafe URLs */
import { getSafeImageSrc, getSafeUrl, sanitizeValue } from '../urlSafety';

describe('getSafeUrl', () => {
    it.each([
        'https://epam.com/path?query=1',
        'http://epam.com',
        'mailto:someone@epam.com',
        'tel:+123456789',
        '/static/uploads/file.pdf',
    ])('should allow safe url: %s', (url) => {
        expect(getSafeUrl(url)).toBe(url);
    });

    it.each([
        'javascript:alert(1)',
        'JaVaScRiPt:alert(1)',
        'java\tscript:alert(1)',
        '  javascript:alert(1)',
        'vbscript:msgbox(1)',
        'data:text/html,<script>alert(1)</script>',
        'data:image/svg+xml,<svg onload=alert(1)>',
    ])('should block unsafe url: %s', (url) => {
        expect(getSafeUrl(url)).toBeUndefined();
    });

    it('should block empty and non-string values', () => {
        expect(getSafeUrl('')).toBeUndefined();
        expect(getSafeUrl(undefined)).toBeUndefined();
        expect(getSafeUrl(null)).toBeUndefined();
        expect(getSafeUrl(42)).toBeUndefined();
    });
});

describe('getSafeImageSrc', () => {
    it('should allow inline images', () => {
        const src = 'data:image/png;base64,iVBORw0KGgo=';
        expect(getSafeImageSrc(src)).toBe(src);
    });

    it('should still block scripts', () => {
        expect(getSafeImageSrc('javascript:alert(1)')).toBeUndefined();
        expect(getSafeImageSrc('data:text/html,<script>alert(1)</script>')).toBeUndefined();
    });
});

describe('sanitizeValue', () => {
    const safeLink = { type: 'link', url: 'https://epam.com', children: [{ text: 'safe' }] };
    const unsafeLink = { type: 'link', url: 'javascript:alert(1)', target: '_blank', children: [{ text: 'bad' }] };

    it('should clear unsafe link url and keep the document shape', () => {
        const value: any = [
            { type: 'paragraph', data: {}, children: [{ text: 'before' }, unsafeLink, safeLink] },
        ];

        const result: any = sanitizeValue(value);

        expect(result).toEqual([
            {
                type: 'paragraph',
                data: {},
                children: [{ text: 'before' }, { ...unsafeLink, url: '' }, safeLink],
            },
        ]);
        expect(Object.keys(result[0].children[1])).toEqual(Object.keys(unsafeLink));
    });

    it('should return the same object when nothing has to be changed', () => {
        const value: any = [
            { type: 'paragraph', children: [{ text: 'text' }, safeLink] },
        ];

        expect(sanitizeValue(value)).toBe(value);
    });

    it('should not mutate the input value', () => {
        const value: any = [{ type: 'paragraph', children: [unsafeLink] }];
        const copy = JSON.parse(JSON.stringify(value));

        sanitizeValue(value);

        expect(value).toEqual(copy);
    });

    it('should sanitize deeply nested links (e.g. in table cells)', () => {
        const value: any = [{
            type: 'table',
            children: [{
                type: 'table_row',
                children: [{
                    type: 'table_cell',
                    children: [{ type: 'paragraph', children: [unsafeLink] }],
                }],
            }],
        }];

        const result: any = sanitizeValue(value);

        expect(result[0].children[0].children[0].children[0].children[0].url).toBe('');
    });

    it('should sanitize iframe, image and attachment urls', () => {
        const value: any = [
            { type: 'iframe', url: 'javascript:alert(1)', children: [{ text: '' }] },
            { type: 'image', url: 'javascript:alert(1)', children: [{ text: '' }] },
            { type: 'attachment', data: { path: 'javascript:alert(1)', fileName: 'a.pdf' }, children: [{ text: '' }] },
        ];

        const result: any = sanitizeValue(value);

        expect(result[0].url).toBe('');
        expect(result[1].url).toBe('');
        expect(result[2].data).toEqual({ path: '', fileName: 'a.pdf' });
    });

    it('should keep valid images and attachments', () => {
        const value: any = [
            { type: 'image', url: 'https://epam.com/image.png', children: [{ text: '' }] },
            { type: 'attachment', data: { path: '/static/uploads/file.pdf' }, children: [{ text: '' }] },
        ];

        expect(sanitizeValue(value)).toBe(value);
    });
});
