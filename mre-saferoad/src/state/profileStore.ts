import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type Vehicle = {
  id: string;
  label: string;
  type: string;
  fuel: string;
  plate?: string;
};

export type Profile = {
  firstName: string;
  lastName: string;
  country: string;
};

type ProfileStore = {
  profile: Profile;
  vehicles: Vehicle[];
  selectedVehicleId?: string;
  setProfile: (profile: Partial<Profile>) => void;
  addVehicle: (vehicle: Vehicle) => void;
  setVehicles: (vehicles: Vehicle[]) => void;
  selectVehicle: (id: string) => void;
  reset: () => void;
  hydrated: boolean;
};

const defaultProfile: Profile = {
  firstName: 'Nom',
  lastName: 'Prénom',
  country: 'France',
};

const defaultVehicles: Vehicle[] = [
  { id: 'veh-1', label: 'SUV familial', type: 'SUV', fuel: 'Diesel', plate: 'AB-123-CD' },
  { id: 'veh-2', label: 'Citadine', type: 'Compacte', fuel: 'Essence', plate: 'EF-456-GH' },
];

export const useProfileStore = create<ProfileStore>()(
  persist(
    (set) => ({
      profile: defaultProfile,
      vehicles: defaultVehicles,
      selectedVehicleId: defaultVehicles[0]?.id,
      hydrated: false,
      setProfile: (profile) => set((state) => ({ profile: { ...state.profile, ...profile } })),
      setVehicles: (vehicles) =>
        set(() => ({
          vehicles,
          selectedVehicleId: vehicles[0]?.id,
        })),
      addVehicle: (vehicle) => set((state) => ({ vehicles: [...state.vehicles, vehicle] })),
      selectVehicle: (id) => set(() => ({ selectedVehicleId: id })),
      reset: () =>
        set(() => ({
          profile: defaultProfile,
          vehicles: defaultVehicles,
          selectedVehicleId: defaultVehicles[0]?.id,
        })),
    }),
    {
      name: 'profile-store',
      storage: createJSONStorage(() => AsyncStorage),
      onRehydrateStorage: () => () => {
        set({ hydrated: true });
      },
    }
  )
);
