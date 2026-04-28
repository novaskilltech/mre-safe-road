import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import PrepareTripScreen from '../PrepareTripScreen';
import { useTripStore } from '../../state/tripStore';
import { generateTripPlan } from '../../services/tripPlan';

// Mock dependencies
jest.mock('../../state/tripStore', () => ({
  useTripStore: jest.fn(),
}));
jest.mock('../../state/authStore', () => ({
  useAuthStore: (selector: any) => selector({ ensureUser: jest.fn() }),
}));
jest.mock('../../state/profileStore', () => ({
  useProfileStore: () => ({ vehicles: [], selectedVehicleId: null }),
}));
jest.mock('../../services/tripPlan');
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

const mockSetField = jest.fn();
const mockReset = jest.fn();

describe('PrepareTripScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    (useTripStore as unknown as jest.Mock).mockReturnValue({
      form: {
        originCountry: 'France',
        departureDate: '2026-07-01',
        passengers: '4',
        vehicleType: 'SUV',
      },
      setField: mockSetField,
      reset: mockReset,
      hydrated: true,
    });
  });

  it('renders correctly with form data', () => {
    const { getByDisplayValue } = render(<PrepareTripScreen />);
    
    expect(getByDisplayValue('France')).toBeTruthy();
    expect(getByDisplayValue('2026-07-01')).toBeTruthy();
  });

  it('updates field when input changes', () => {
    const { getByDisplayValue } = render(<PrepareTripScreen />);
    
    const input = getByDisplayValue('France');
    fireEvent.changeText(input, 'Espagne');
    
    expect(mockSetField).toHaveBeenCalledWith('originCountry', 'Espagne');
  });

  it('calls generateTripPlan when button is pressed', async () => {
    (generateTripPlan as jest.Mock).mockResolvedValue({
      summary: 'Bon voyage!',
      sections: [{ title: 'Documents', items: ['Passeport'] }],
      tips: ['Pause toutes les 2h']
    });

    const { getByText } = render(<PrepareTripScreen />);
    
    const generateButton = getByText('Générer le plan');
    fireEvent.press(generateButton);
    
    await waitFor(() => {
      expect(generateTripPlan).toHaveBeenCalled();
      expect(getByText('Bon voyage!')).toBeTruthy();
    });
  });

  it('calls reset when reset button is pressed', () => {
    const { getByText } = render(<PrepareTripScreen />);
    
    const resetButton = getByText('Réinitialiser');
    fireEvent.press(resetButton);
    
    expect(mockReset).toHaveBeenCalled();
  });
});
