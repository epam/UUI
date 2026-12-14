import React from 'react';
import { useUuiContext } from '@epam/uui-core';

import { ToolbarButton } from '../../implementation/ToolbarButton';

import { isElement, PlateEditor, PlateElement, PlatePlugin, someNode } from '@udecode/plate-common';
import { ELEMENT_LINK, LinkPlugin, createLinkPlugin, withLink } from '@udecode/plate-link';
import { useIsPluginActive } from '../../helpers';
import { ReactComponent as LinkIcon } from '../../icons/link.svg';
import { AddLinkModal } from './AddLinkModal';
import { WithToolbarButton } from '../../implementation/Toolbars';
import { LINK_TYPE } from './constants';
import { normalizeLinkElement } from '../../migrations';
import { getSafeUrl } from '../../urlSafety';

export const linkPlugin = (): PlatePlugin => createLinkPlugin<WithToolbarButton & LinkPlugin>({
    type: LINK_TYPE,
    overrideByKey: {
        [ELEMENT_LINK]: {
            // Pass a sanitized `href` via `getSafeUrl` so relative, anchor, `tel:` and other safe non-http(s) URLs keep their `href`
            // (Plate's `getLinkAttributes` drops them), while unsafe schemes like `javascript:` still render without `href`.
            component: (props) => (
                <PlateElement
                    as="a"
                    { ...props }
                    style={ { display: 'inline' } }
                    target="_blank"
                    rel="noopener noreferrer"
                    href={ getSafeUrl(props.element.url) }
                />
            ),
        },
    },
    options: {
        keepSelectedTextOnPaste: false,
        floatingBarButton: LinkButton,
    },
    // move to common function / plugin
    withOverrides: (editor, plugin) => {
        const { normalizeNode } = editor;

        // eslint-disable-next-line no-param-reassign
        editor = withLink(editor, plugin);

        editor.normalizeNode = (entry) => {
            const [node] = entry;

            if (isElement(node) && node.type === LINK_TYPE) {
                normalizeLinkElement(editor, entry);
            }

            normalizeNode(entry);
        };

        return editor;
    },
});

interface ToolbarLinkButtonProps {
    editor: PlateEditor;
}

export function LinkButton({ editor }: ToolbarLinkButtonProps) {
    const context = useUuiContext();

    if (!useIsPluginActive(ELEMENT_LINK)) return null;

    const isLink = !!editor?.selection && someNode(editor, { match: { type: LINK_TYPE } });

    return (
        <ToolbarButton
            onClick={ async (event) => {
                if (!editor) return;

                event.preventDefault();
                context.uuiModals.show<string>((modalProps): any => (
                    <AddLinkModal
                        editor={ editor }
                        { ...modalProps }
                    />
                )).catch(() => null);
            } }
            icon={ LinkIcon }
            isActive={ !!editor?.selection && isLink }
        />
    );
}
