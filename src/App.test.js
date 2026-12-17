import { fireEvent, render, screen, within } from '@testing-library/react';
import axios from 'axios';
import App from './App';

jest.mock('axios', () => ({ get: jest.fn() }));

test('searches the selected catalog and preserves the supplied add-on price', async () => {
  axios.get.mockResolvedValueOnce({ data: [{ PKG: 'NFLIX', ACF: 0, BUCD: 1798 }] });
  render(<App />);
  expect(await screen.findByRole('cell', { name: 'NFLIX' })).toBeInTheDocument();
  expect(screen.getByRole('tab', { name: 'Base Packages' })).toHaveAttribute('aria-selected', 'true');

  fireEvent.click(screen.getByRole('tab', { name: 'Add-ons' }));
  fireEvent.change(screen.getByRole('searchbox', { name: 'Search packages' }), {
    target: { value: ' nflix ' },
  });
  const panel = screen.getByRole('tabpanel', { name: 'Add-ons' });
  expect(within(panel).getByRole('cell', { name: '2,221.77' })).toBeInTheDocument();
  expect(within(panel).getAllByRole('row')).toHaveLength(2);

  fireEvent.change(screen.getByRole('searchbox', { name: 'Search packages' }), {
    target: { value: 'missing-code' },
  });
  expect(within(panel).getByRole('status')).toHaveTextContent('No matching add-ons.');
});

test('refreshes both Search and the selected Lookup from the package API', async () => {
  axios.get
    .mockResolvedValueOnce({
      data: [{ PKG: 'NEW101', ACF: '100', BUCD: 0, Rental: '100', Decision: 'Original' }],
    })
    .mockResolvedValueOnce({
      data: [{ PKG: 'NEW101', ACF: { $numberDecimal: '200' }, BUCD: 0, Rental: 200, Decision: 'Updated' }],
    });

  render(<App />);
  await screen.findByRole('cell', { name: 'NEW101' });
  fireEvent.change(screen.getByPlaceholderText('Enter package code'), {
    target: { value: ' new101 ' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'View' }));
  expect(screen.getByText('With Tax: 142.02')).toBeInTheDocument();
  expect(screen.getByText('Decision: Original')).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: 'Refresh packages' }));
  expect(await screen.findByRole('cell', { name: 'Updated' })).toBeInTheDocument();
  expect(screen.getByText('Decision: Updated')).toBeInTheDocument();
  expect(screen.getByText('With Tax: 284.04')).toBeInTheDocument();
});
