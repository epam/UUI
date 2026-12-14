import fs from 'fs';
import path from 'path';
import { createDeserializer, createSerializer } from '../serialization';
import {
    baseMarksPlugin,
    headerPlugin,
    colorPlugin,
    superscriptPlugin,
    listPlugin,
    toDoListPlugin,
    quotePlugin,
    linkPlugin,
    notePlugin,
    uploadFilePlugin,
    attachmentPlugin,
    imagePlugin,
    videoPlugin,
    iframePlugin,
    separatorPlugin,
    tablePlugin,
    codeBlockPlugin,
} from '../plugins';
import { defaultPlugins } from '../defaultPlugins';
import { PlatePlugin } from '@udecode/plate-common';
import { createTempEditor } from '../helpers';
import { expectedSlateValue, inputMarkdowValue, editorValueMock } from './data/md-serialization';
import { PARAGRAPH_TYPE } from '../plugins/paragraphPlugin';

export const readTestFile = (filepath: string): string => {
    const absoluteFilepath = path.resolve(__dirname, filepath);
    return fs.readFileSync(absoluteFilepath, 'utf8');
};

export const createClipboardData = (html: string, rtf?: string): DataTransfer =>
    ({
        getData: (format: string) => (format === 'text/html' ? html : rtf),
    } as any);

const plugins: PlatePlugin[] = [
    ...baseMarksPlugin(),
    ...defaultPlugins,
    headerPlugin(),
    colorPlugin(),
    superscriptPlugin(),
    listPlugin(),
    toDoListPlugin(),
    quotePlugin(),
    linkPlugin(),
    notePlugin(),
    uploadFilePlugin({}),
    attachmentPlugin(),
    imagePlugin(),
    videoPlugin(),
    iframePlugin(),
    separatorPlugin(),
    tablePlugin(),
    codeBlockPlugin(),
];

const initEditor = () => {
    const editor = createTempEditor(plugins);
    editor.children = [
        {
            data: {},
            type: PARAGRAPH_TYPE,
            children: [
                {
                    text: '',
                },
            ],
        },
    ];

    return editor;
};

describe('serialization', () => {
    it('should paste data with tables', async () => {
        const editor = initEditor();

        const data = createClipboardData(readTestFile('./data/serialization.html'));
        editor.insertData(data);

        expect(editor.children).toMatchSnapshot();
    });

    it('should serialize markdown', async () => {
        const serializeMd = createSerializer('md');
        const serializedMd = serializeMd(editorValueMock);
        expect(serializedMd).toMatchSnapshot();
    });

    it('should deserialize markdown', async () => {
        const deserializeMd = createDeserializer('md');
        const deserializedMd = deserializeMd(inputMarkdowValue);
        expect(deserializedMd).toEqual(expectedSlateValue);
    });

    it('should safely serialize image urls to html', () => {
        const serializeHtml = createSerializer('html');
        const html = serializeHtml([
            { type: 'image', url: 'x" onerror="alert(1)', children: [{ text: '' }] },
            // eslint-disable-next-line no-script-url
            { type: 'image', url: 'javascript:alert(1)', children: [{ text: '' }] },
            { type: 'image', url: 'https://epam.com/img.png', children: [{ text: '' }] },
        ] as any);

        expect(html).not.toContain('" onerror="');
        expect(html).toContain('src="x%22 onerror=%22alert(1)"');
        // eslint-disable-next-line no-script-url
        expect(html).not.toContain('javascript:');
        expect(html).toContain('src="https://epam.com/img.png"');
    });

    it.each([
        ['html' as const],
        ['md' as const],
    ])('should not serialize unsafe link urls to %s', (type) => {
        const serialize = createSerializer(type);
        const output = serialize([
            // eslint-disable-next-line no-script-url
            { type: 'paragraph', children: [{ type: 'link', url: 'javascript:alert(1)', children: [{ text: 'unsafe' }] }] },
            { type: 'paragraph', children: [{ type: 'link', url: 'https://epam.com/', children: [{ text: 'safe' }] }] },
        ] as any);

        // eslint-disable-next-line no-script-url
        expect(output).not.toContain('javascript:');
        expect(output).toContain('https://epam.com/');
    });

    it.each([
        ['html' as const],
        ['md' as const],
    ])('should return default empty paragraph when deserializing empty %s', (type) => {
        const deserialize = createDeserializer(type);
        expect(deserialize('')).toEqual([{ type: PARAGRAPH_TYPE, children: [{ text: '' }] }]);
    });

    it('should sanitize unsafe urls when deserializing html', () => {
        const deserializeHtml = createDeserializer('html');
        const result = deserializeHtml(
            '<p><a href="javascript:alert(1)">unsafe</a> <a href="https://epam.com/">safe</a></p><img src="javascript:alert(1)" />',
        );

        const serialized = JSON.stringify(result);
        // eslint-disable-next-line no-script-url
        expect(serialized).not.toContain('javascript:');
        expect(serialized).toContain('https://epam.com/');
    });

    it('should sanitize unsafe urls when deserializing md', () => {
        const deserializeMd = createDeserializer('md');
        const result = deserializeMd('[unsafe](javascript:alert(1)) [safe](https://epam.com/)');

        const serialized = JSON.stringify(result);
        // eslint-disable-next-line no-script-url
        expect(serialized).not.toContain('javascript:');
        expect(serialized).toContain('https://epam.com/');
    });
});
