import React from 'react';
import { fireEvent, renderSnapshotWithContextAsync, renderWithContextAsync, screen } from '@epam/uui-test-utils';
import { uuiMarkers } from '@epam/uui-core';
import { PickerToggler } from '../PickerToggler';

describe('PickerToggler', () => {
    it('should render with minimum props', async () => {
        const tree = await renderSnapshotWithContextAsync(
            <PickerToggler
                pickerMode="single"
                searchPosition="none"
                closePickerBody={ jest.fn }
            />,
        );
        expect(tree).toMatchSnapshot();
    });

    it('should render with maximum props', async () => {
        const tree = await renderSnapshotWithContextAsync(
            <PickerToggler
                pickerMode="multi"
                onClick={ jest.fn }
                onKeyDown={ jest.fn }
                value={ null }
                onValueChange={ jest.fn }
                size="48"
                maxItems={ 6 }
                getName={ (item) => item }
                selectedRowsCount={ 1 }
                selection={ [
                    {
                        id: 'test',
                        index: 1,
                        rowKey: 'test',
                        value: 'test',
                    },
                ] }
                onBlur={ jest.fn }
                onClear={ jest.fn }
                searchPosition="none"
                closePickerBody={ jest.fn }
            />,
        );
        expect(tree).toMatchSnapshot();
    });

    it('should not apply clickable marker or trigger onFocus when isReadonly is true', async () => {
        const onFocus = jest.fn();
        await renderWithContextAsync(
            <PickerToggler
                pickerMode="single"
                searchPosition="input"
                isReadonly
                onFocus={ onFocus }
                closePickerBody={ jest.fn }
            />,
        );
        const input = screen.getByRole('searchbox');

        expect(input).toHaveAttribute('readonly');
        expect(input).not.toHaveClass(uuiMarkers.clickable);
        expect(input).not.toHaveClass('cursorText');

        fireEvent.focus(input);
        expect(onFocus).not.toHaveBeenCalled();
    });

    it('should not apply clickable marker or trigger onFocus when isDisabled is true', async () => {
        const onFocus = jest.fn();
        await renderWithContextAsync(
            <PickerToggler
                pickerMode="single"
                searchPosition="input"
                isDisabled
                onFocus={ onFocus }
                closePickerBody={ jest.fn }
            />,
        );
        const input = screen.getByRole('searchbox');

        expect(input).toBeDisabled();
        expect(input).not.toHaveClass(uuiMarkers.clickable);
        expect(input).not.toHaveClass('cursorText');

        fireEvent.focus(input);
        expect(onFocus).not.toHaveBeenCalled();
    });
});
