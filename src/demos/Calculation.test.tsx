import { fireEvent, render, screen, within } from '@testing-library/react';
import { expect, it } from 'vitest';
import { Calculation } from './Calculation';

const click = (name: RegExp) => fireEvent.click(screen.getByRole('button', { name }));

it.each(['A', 'B', 'C'])('reveals only the calculation for %s before asking for a choice', checked => {
  render(<Calculation />);
  expect(screen.queryByText('Actual')).not.toBeInTheDocument();
  click(new RegExp('^Check ' + checked));
  const value = { A: '30', B: '14', C: '9' }[checked];
  expect(screen.getByText(/You calculated/)).toHaveTextContent(value + ' meV/atom');
  expect(screen.getAllByText('Calculated')).toHaveLength(1);
  expect(screen.queryByRole('button', { name: /^Check/ })).not.toBeInTheDocument();
  expect(screen.queryByText('Actual')).not.toBeInTheDocument();
  expect(screen.getByText(/You calculated/)).toHaveTextContent(checked === 'B' ? 'Both models predicted' : 'Model 2 was closer');
  for (const pick of ['A', 'B', 'C']) {
    click(new RegExp('^Pick ' + pick));
    expect(screen.getByRole('heading')).toHaveTextContent(
      pick === 'C' ? 'C has the lowest energy' : (pick === 'A' ? '21' : '5') + ' meV/atom higher'
    );
    click(/Play again/);
    click(new RegExp('^Check ' + checked));
  }
});

it('keeps both prediction columns and both mean errors fixed when the winner changes', () => {
  render(<Calculation />);
  click(/^Check A/);
  click(/^Pick C/);
  fireEvent.click(screen.getByText(/See the numbers/));
  const readRows = () => within(screen.getByRole('table')).getAllByRole('row').slice(1).map(row =>
    within(row).getAllByRole('cell').map(cell => Number(cell.textContent))
  );
  const first = readRows();
  click(/What if/);
  const second = readRows();
  for (const column of [0, 1]) {
    expect(first.map(row => row[column])).toEqual(second.map(row => row[column]));
    for (const rows of [first, second]) {
      expect(rows).toHaveLength(6);
      expect(rows.reduce((sum, row) => sum + Math.abs(row[column] - row[2]), 0) / 6).toBe(6);
    }
  }
  expect(first.map(row => row[2])).toEqual([30, 14, 9, 36, 49, 56]);
  expect(second.map(row => row[2])).toEqual([4, 14, 19, 46, 59, 68]);
  expect(screen.getByRole('heading')).toHaveTextContent('Now A has the lowest energy');
  click(/Back to your result/);
  expect(screen.getByRole('heading')).toHaveTextContent('You found it');
  click(/Play again/);
  expect(screen.queryByText('Actual')).not.toBeInTheDocument();
});
