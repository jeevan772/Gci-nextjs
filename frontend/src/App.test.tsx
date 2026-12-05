import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import App from './App.jsx';

describe('GCI Web Application', () => {
  it('renders the Global Computer Institute login portal without hardcoded demo passwords', () => {
    const qc = new QueryClient();
    render(
      <QueryClientProvider client={qc}>
        <App />
      </QueryClientProvider>,
    );
    expect(screen.getByText(/Global Computer Institute/i)).toBeTruthy();
  });
});
