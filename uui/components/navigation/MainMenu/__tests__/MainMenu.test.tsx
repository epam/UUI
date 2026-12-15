import React from 'react';
import { MainMenu } from '../MainMenu';
import { MainMenuButton } from '../MainMenuButton';
import ReactDOM from 'react-dom';
import { renderSnapshotWithContextAsync } from '@epam/uui-test-utils';

describe('MainMenu', () => {
    const oldPortal = ReactDOM.createPortal;

    beforeAll(() => {
        ReactDOM.createPortal = (node) => node as any;
    });

    afterAll(() => {
        ReactDOM.createPortal = oldPortal;
    });

    it('should be rendered correctly with default props', async () => {
        const tree = await renderSnapshotWithContextAsync(
            <MainMenu
                items={ [
                    {
                        id: 'btn',
                        render: () => <MainMenuButton key="btn" />,
                        priority: 0,
                    },
                ] }
            />,
        );
        expect(tree).toMatchSnapshot();
    });

    it('should be rendered correctly with serverBadge', async () => {
        const tree = await renderSnapshotWithContextAsync(
            <MainMenu
                serverBadge="Dev"
                items={ [
                    {
                        id: 'btn',
                        render: () => <MainMenuButton key="btn" />,
                        priority: 0,
                    },
                ] }
            />,
        );
        expect(tree).toMatchSnapshot();
    });
});
