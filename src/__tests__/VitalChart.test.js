import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import VitalChart from '../components/VitalChart';

// LineChart uses react-native-svg internally — mock the whole module
jest.mock('react-native-chart-kit', () => ({
  LineChart: () => null,
}));

// Data within the last 3 days (visible in the default W range)
const RECENT_DATA = [
  {
    id: '1',
    value: 72,
    timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: '2',
    value: 78,
    timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

// Data older than 30 days (outside any short range)
const OLD_DATA = [
  {
    id: '3',
    value: 65,
    timestamp: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

describe('VitalChart', () => {
  it('shows empty state when data array is empty', () => {
    render(<VitalChart data={[]} unit="bpm" />);

    expect(screen.getByTestId('chart-empty')).toBeTruthy();
    expect(screen.getByText('No data in this period')).toBeTruthy();
  });

  it('does not show empty state when recent data is provided', () => {
    render(<VitalChart data={RECENT_DATA} unit="bpm" />);

    expect(screen.queryByTestId('chart-empty')).toBeNull();
  });

  it('renders all five time-range buttons', () => {
    render(<VitalChart data={[]} unit="bpm" />);

    expect(screen.getByTestId('range-D')).toBeTruthy();
    expect(screen.getByTestId('range-W')).toBeTruthy();
    expect(screen.getByTestId('range-M')).toBeTruthy();
    expect(screen.getByTestId('range-6M')).toBeTruthy();
    expect(screen.getByTestId('range-Y')).toBeTruthy();
  });

  it('shows empty state after switching to a range that contains no data', () => {
    // OLD_DATA is 60 days old — visible in Y but not in W (default)
    render(<VitalChart data={OLD_DATA} unit="bpm" />);

    // Default W range: no data within 7 days → empty state
    expect(screen.getByTestId('chart-empty')).toBeTruthy();

    // Switch to Y range: data becomes visible → empty state gone
    fireEvent.press(screen.getByTestId('range-Y'));
    expect(screen.queryByTestId('chart-empty')).toBeNull();
  });
});
