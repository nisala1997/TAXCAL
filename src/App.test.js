import { fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import App from './App';

jest.mock('axios', () => ({ get: jest.fn() }));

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
