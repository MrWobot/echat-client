import { render, screen } from '@testing-library/react';
import CoreUI from './CoreUI';

test('renders learn react link', () => {
  render(<CoreUI />);
  const linkElement = screen.getByText(/learn react/i);
  expect(linkElement).toBeInTheDocument();
});
