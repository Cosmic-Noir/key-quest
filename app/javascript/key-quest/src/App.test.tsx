import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import App from './App';

const renderApp = () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } }
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  );
};

test('renders the game start action', async () => {
  renderApp();

  expect(await screen.findByRole('button', { name: /begin mission/i })).toBeInTheDocument();
});

test('Escape opens and closes the pause menu', async () => {
  window.HTMLMediaElement.prototype.play = jest.fn().mockResolvedValue(undefined);
  window.HTMLMediaElement.prototype.pause = jest.fn();

  renderApp();
  fireEvent.click(await screen.findByRole('button', { name: /begin mission/i }));
  fireEvent.click(screen.getByRole('button', { name: /next/i }));
  fireEvent.click(await screen.findByRole('button', { name: /start level/i }));

  fireEvent.keyDown(window, { key: 'Escape' });
  expect(screen.getByRole('heading', { name: /mission paused/i })).toBeInTheDocument();

  fireEvent.keyDown(window, { key: 'Escape' });
  expect(screen.queryByRole('heading', { name: /mission paused/i })).not.toBeInTheDocument();
});
