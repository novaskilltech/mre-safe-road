import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import ChecklistScreen from '../ChecklistScreen';
import { useChecklistStore, equipmentSeed, vehicleSeed } from '../../state/checklistStore';
import { useProfileStore } from '../../state/profileStore';
import { fetchChecklistRemote } from '../../services/checklist';

// Mock dependencies
jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({ navigate: jest.fn() }),
}));

jest.mock('@expo/vector-icons', () => ({
  Ionicons: 'Ionicons',
}));

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

jest.mock('../../state/checklistStore', () => ({
  useChecklistStore: jest.fn(),
  equipmentSeed: [
    { id: 'triangle', label: 'Triangle de présignalisation', checked: false },
  ],
  vehicleSeed: [
    { id: 'pneus', label: 'Pression pneus', checked: false },
  ],
}));

jest.mock('../../state/profileStore', () => ({
  useProfileStore: jest.fn(),
}));
jest.mock('../../state/tripStore', () => ({
  useTripStore: () => ({ form: { vehicleType: 'Car' } }),
}));
jest.mock('../../state/authStore', () => ({
  useAuthStore: (selector: any) => selector({ ensureUser: jest.fn().mockResolvedValue({}) }),
}));
jest.mock('../../services/checklist');
jest.mock('../../utils/toast', () => ({ showToast: jest.fn() }));

const mockToggleEquipment = jest.fn();
const mockReset = jest.fn();
const mockSetRecord = jest.fn();

describe('ChecklistScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    
    (useChecklistStore as unknown as jest.Mock).mockReturnValue({
      records: {},
      toggleEquipment: mockToggleEquipment,
      toggleVehicle: jest.fn(),
      reset: mockReset,
      hydrated: true,
      setRecord: mockSetRecord,
    });

    (useProfileStore as unknown as jest.Mock).mockReturnValue({
      vehicles: [],
      selectedVehicleId: null,
    });
  });

  it('renders correctly with default equipment', async () => {
    const { getByText } = render(<ChecklistScreen />);
    
    expect(getByText('Check-list sécurité')).toBeTruthy();
    expect(getByText('Triangle de présignalisation')).toBeTruthy();
  });

  it('calls toggleEquipment when an item is pressed', () => {
    const { getByText } = render(<ChecklistScreen />);
    
    const item = getByText('Triangle de présignalisation');
    fireEvent.press(item);
    
    expect(mockToggleEquipment).toHaveBeenCalled();
  });

  it('calls reset when reset button is pressed', () => {
    const { getByText } = render(<ChecklistScreen />);
    
    const resetButton = getByText('Réinitialiser la check-list');
    fireEvent.press(resetButton);
    
    expect(mockReset).toHaveBeenCalled();
  });

  it('fetches remote checklist if pristine (BUG-004 fix verification)', async () => {
    (fetchChecklistRemote as jest.Mock).mockResolvedValue({
      equipment: [{ id: 'test', label: 'Remote Item', checked: true }],
      vehicle: []
    });

    render(<ChecklistScreen />);
    
    await waitFor(() => {
      expect(fetchChecklistRemote).toHaveBeenCalled();
      expect(mockSetRecord).toHaveBeenCalledWith('Car', expect.any(Object));
    });
  });
});
