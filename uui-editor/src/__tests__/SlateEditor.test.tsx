/* eslint-disable no-script-url -- test fixtures intentionally contain unsafe URLs */
import React from 'react';
import { fireEvent, setupComponentForTest, screen } from '@epam/uui-test-utils';
import { SlateEditor, PlateEditorProps } from '../SlateEditor';
import { linkPlugin } from '../plugins/linkPlugin';
import { AddLinkModal } from '../plugins/linkPlugin/AddLinkModal';
import { paragraphPlugin } from '../plugins/paragraphPlugin';
import { createTempEditor } from '../helpers';

async function setupSlateEditor() {
    const {
        result, mocks, setProps,
    } = await setupComponentForTest<PlateEditorProps>(
        () => {
            return {
                value: [{ type: 'paragraph', children: [{ text: 'Hello' }] }],
                onValueChange: jest.fn(),
                isReadonly: false,
                plugins: [],
                mode: 'form',
                placeholder: 'Add description',
                minHeight: 'none',
                fontSize: '14',
            };
        },
        (props) => <SlateEditor { ...props } />,
    );

    const input = screen.getByRole<HTMLInputElement>('textbox');
    const dom = { input };

    return {
        result,
        setProps,
        mocks,
        dom,
    };
}

describe('SlateEditor', () => {
    it('should update editor.childrent on editor value prop change', async () => {
        const { setProps } = await setupSlateEditor();
        expect(screen.getByText('Hello')).toBeInTheDocument();

        setProps({ value: [
            { type: 'paragraph', children: [{ text: 'World' }] },
        ] });

        expect(screen.queryByText('Hello')).not.toBeInTheDocument();
        expect(screen.getByText('World')).toBeInTheDocument();
    });

    describe('links rendering', () => {
        async function setupWithLinks() {
            await setupComponentForTest<PlateEditorProps>(
                () => ({
                    value: [
                        {
                            type: 'paragraph',
                            children: [
                                { type: 'link', url: 'javascript:alert(1)', children: [{ text: 'unsafe link' }] },
                                { text: ' ' },
                                { type: 'link', url: 'https://epam.com/', children: [{ text: 'safe link' }] },
                                { text: ' ' },
                                { type: 'link', url: '/docs/page', children: [{ text: 'relative link' }] },
                                { text: ' ' },
                                { type: 'link', url: '#section-1', children: [{ text: 'anchor link' }] },
                                { text: ' ' },
                                { type: 'link', url: 'tel:+123456789', children: [{ text: 'tel link' }] },
                                { text: ' ' },
                                { type: 'link', url: 'www.epam.com', children: [{ text: 'schemeless link' }] },
                            ],
                        },
                    ] as any,
                    onValueChange: jest.fn(),
                    isReadonly: true,
                    plugins: [linkPlugin()],
                    mode: 'form',
                    minHeight: 'none',
                    fontSize: '14',
                }),
                (props) => <SlateEditor { ...props } />,
            );
        }

        it('should not render href for unsafe link stored in the document', async () => {
            await setupWithLinks();

            const unsafeLink = screen.getByText('unsafe link').closest('a');
            expect(unsafeLink).toBeInTheDocument();
            expect(unsafeLink).not.toHaveAttribute('href');
        });

        it.each([
            ['safe link', 'https://epam.com/'],
            ['relative link', '/docs/page'],
            ['anchor link', '#section-1'],
            ['tel link', 'tel:+123456789'],
            ['schemeless link', 'www.epam.com'],
        ])('should render href for %s', async (label, expectedHref) => {
            await setupWithLinks();

            const linkEl = screen.getByText(label).closest('a');
            expect(linkEl).toHaveAttribute('href', expectedHref);
        });
    });

    describe('AddLinkModal', () => {
        function createEditorWithSelection() {
            const editor = createTempEditor([paragraphPlugin(), linkPlugin()]);
            editor.children = [
                { type: 'paragraph', children: [{ text: 'Hello world' }] },
            ];
            editor.selection = {
                anchor: { path: [0, 0], offset: 0 },
                focus: { path: [0, 0], offset: 5 },
            };
            return editor;
        }

        it.each([
            'https://epam.com/',
            '/docs/page',
            '#section-1',
            'tel:+123456789',
            'www.epam.com',
        ])('should save safe link %s into editor', async (url) => {
            const editor = createEditorWithSelection();
            const success = jest.fn();

            await setupComponentForTest(
                () => ({
                    editor,
                    isActive: true,
                    zIndex: 1,
                    depth: 0,
                    success,
                    abort: jest.fn(),
                }),
                (props) => <AddLinkModal key="add-link" { ...props } />,
            );

            const input = screen.getByRole('textbox');
            fireEvent.change(input, { target: { value: url } });

            const saveButton = screen.getByRole('button', { name: 'Save' });
            expect(saveButton).not.toHaveAttribute('aria-disabled', 'true');
            fireEvent.click(saveButton);

            expect(success).toHaveBeenCalledWith(true);
            const linkNode = (editor.children[0] as any).children.find((n: any) => n.type === 'link');
            expect(linkNode).toBeDefined();
            expect(linkNode.url).toBe(url);
        });

        it('should disable Save and show validation message for unsafe link', async () => {
            const editor = createEditorWithSelection();
            const success = jest.fn();

            await setupComponentForTest(
                () => ({
                    editor,
                    isActive: true,
                    zIndex: 1,
                    depth: 0,
                    success,
                    abort: jest.fn(),
                }),
                (props) => <AddLinkModal key="add-link" { ...props } />,
            );

            const input = screen.getByRole('textbox');
            fireEvent.change(input, { target: { value: 'javascript:alert(1)' } });

            expect(screen.getByText('This link type is not allowed')).toBeInTheDocument();
            expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('aria-disabled', 'true');
            expect(success).not.toHaveBeenCalled();
        });
    });
});
