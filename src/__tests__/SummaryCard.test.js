import React from 'react';
import { render, screen } from '@testing-library/react-native';
import SummaryCard from '../components/SummaryCard';
import { Colors } from '../constants/theme';

const BASE_PROPS = {
  label: 'Heart Rate',
  unit: 'bpm',
  icon: 'pulse',
  bg: Colors.cardGreen,
  iconColor: '#2E7D32',
};

describe('SummaryCard', () => {
  it('renders the label and unit when a value is provided', () => {
    render(<SummaryCard {...BASE_PROPS} value={72} />);

    expect(screen.getByText('Heart Rate')).toBeTruthy();
    expect(screen.getByText('72')).toBeTruthy();
    expect(screen.getByText('bpm')).toBeTruthy();
  });

  it('renders "--" and "No data yet" when value is null', () => {
    render(<SummaryCard {...BASE_PROPS} value={null} />);

    expect(screen.getByTestId('summary-card-value')).toHaveTextContent('--');
    expect(screen.getByText('No data yet')).toBeTruthy();
  });

  it('renders "--" and "No data yet" when value is undefined', () => {
    render(<SummaryCard {...BASE_PROPS} />);

    expect(screen.getByTestId('summary-card-value')).toHaveTextContent('--');
    expect(screen.getByText('No data yet')).toBeTruthy();
  });

  it('renders an up-arrow when trend is "up"', () => {
    render(<SummaryCard {...BASE_PROPS} value={72} trend="up" />);

    expect(screen.getByTestId('trend-up')).toBeTruthy();
    expect(screen.queryByTestId('trend-down')).toBeNull();
  });

  it('renders a down-arrow when trend is "down"', () => {
    render(<SummaryCard {...BASE_PROPS} value={65} trend="down" />);

    expect(screen.getByTestId('trend-down')).toBeTruthy();
    expect(screen.queryByTestId('trend-up')).toBeNull();
  });

  it('renders no trend arrow when trend is null', () => {
    render(<SummaryCard {...BASE_PROPS} value={72} trend={null} />);

    expect(screen.queryByTestId('trend-up')).toBeNull();
    expect(screen.queryByTestId('trend-down')).toBeNull();
  });

  it('renders the lastUpdated timestamp when provided', () => {
    render(<SummaryCard {...BASE_PROPS} value={72} lastUpdated="13:54" />);

    expect(screen.getByText('13:54')).toBeTruthy();
  });

  it('does not render a timestamp when lastUpdated is not provided', () => {
    render(<SummaryCard {...BASE_PROPS} value={72} />);

    expect(screen.queryByText(/^\d{2}:\d{2}$/)).toBeNull();
  });
});
