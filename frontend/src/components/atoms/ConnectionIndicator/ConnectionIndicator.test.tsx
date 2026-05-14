import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import ConnectionIndicator from './index';
import { ThemeProvider } from 'styled-components';
import { theme } from '../../../styles/theme';

describe('ConnectionIndicator', () => {
  const renderWithTheme = (ui: React.ReactElement) => {
    return render(
      <ThemeProvider theme={theme}>
        {ui}
      </ThemeProvider>
    );
  };

  it('renders connected status with a Date object', () => {
    const date = new Date();
    renderWithTheme(<ConnectionIndicator status="connected" lastUpdated={date} />);
    expect(screen.getByText(/Connected/i)).toBeInTheDocument();
    expect(screen.getByText(new RegExp(date.toLocaleTimeString()))).toBeInTheDocument();
  });

  it('renders disconnected status with a string', () => {
    const timeString = "12:00:00 PM";
    renderWithTheme(<ConnectionIndicator status="disconnected" lastUpdated={timeString} onReconnect={() => {}} />);
    expect(screen.getByText(/Disconnected/i)).toBeInTheDocument();
    expect(screen.getByText(new RegExp(timeString))).toBeInTheDocument();
    expect(screen.getByText(/Retry/i)).toBeInTheDocument();
  });

  it('renders connecting status', () => {
    renderWithTheme(<ConnectionIndicator status="connecting" lastUpdated={new Date()} />);
    expect(screen.getByText(/Connecting.../i)).toBeInTheDocument();
  });
});
