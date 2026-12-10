import { sanitizeUrl } from '@braintree/sanitize-url';
import { Value } from '@udecode/plate-common';
import { LINK_TYPE } from './plugins/linkPlugin/constants';
import { IFRAME_TYPE } from './plugins/iframePlugin/constants';
import { IMAGE_TYPE } from './plugins/imagePlugin/constants';
import { ATTACHMENT_TYPE } from './plugins/attachmentPlugin/constants';

/**
 * URL safety helpers.
 *
 * Rich text content (including content saved before this check existed) can contain URLs with dangerous schemes,
 * e.g. `javascript:`. Such URLs are never rendered into `href`/`src` attributes, and are cleared on save.
 * Stored data is not migrated: the document shape is preserved, only unsafe URL values are replaced with an empty string.
 */

const BLOCKED_URL = 'about:blank';
const DATA_IMAGE_PATTERN = /^data:image\//i;

/**
 * Returns the URL unchanged if it is safe to be used in `href`/`src`, otherwise `undefined`.
 * Allowed: http(s), mailto, tel, other non-script schemes and relative URLs.
 * Blocked: javascript:, vbscript:, data: (except images, see `getSafeImageSrc`), empty and non-string values.
 */
export const getSafeUrl = (url: unknown): string | undefined => {
    if (typeof url !== 'string' || url.length === 0) {
        return undefined;
    }
    return sanitizeUrl(url) === BLOCKED_URL ? undefined : url;
};

/** Same as `getSafeUrl`, but also allows inline `data:image/*` sources. */
export const getSafeImageSrc = (url: unknown): string | undefined => {
    if (typeof url === 'string' && DATA_IMAGE_PATTERN.test(url)) {
        return url;
    }
    return getSafeUrl(url);
};

type AnyNode = Record<string, any>;

const isUnsafe = (value: unknown, getSafe: (url: unknown) => string | undefined): boolean => (
    typeof value === 'string' && value.length > 0 && getSafe(value) === undefined
);

const sanitizeNode = (node: AnyNode): AnyNode => {
    let next = node;

    if ((node.type === LINK_TYPE || node.type === IFRAME_TYPE) && isUnsafe(node.url, getSafeUrl)) {
        next = { ...next, url: '' };
    }

    if (node.type === IMAGE_TYPE && isUnsafe(node.url, getSafeImageSrc)) {
        next = { ...next, url: '' };
    }

    if (node.type === ATTACHMENT_TYPE && node.data && isUnsafe(node.data.path, getSafeUrl)) {
        next = { ...next, data: { ...node.data, path: '' } };
    }

    if (Array.isArray(node.children)) {
        const children = node.children.map(sanitizeNode);
        if (children.some((child: AnyNode, index: number) => child !== node.children[index])) {
            next = { ...next, children };
        }
    }

    return next;
};

/**
 * Replaces unsafe URLs in the Slate value (links, iframes, images, attachments) with empty strings.
 * Keeps all keys, types and the rest of the structure. Returns the same object if nothing has to be changed.
 */
export const sanitizeValue = <V extends Value>(value: V): V => {
    if (!Array.isArray(value)) {
        return value;
    }

    const sanitized = value.map((node) => sanitizeNode(node as AnyNode)) as V;
    const hasChanges = sanitized.some((node, index) => node !== value[index]);

    return hasChanges ? sanitized : value;
};
