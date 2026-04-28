import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type TripForm = {
  originCountry: string;
  departureDate: string;
  passengers: string;
  vehicleType: string;
};

type TripStore = {
  form: TripForm;
  setField: <K extends keyof TripForm>(key: K, value: TripForm[K]) => void;
  reset: () => void;
  hydrated: boolean;
};

const defaults: TripForm = {
  originCountry: 'France',
  departureDate: '2025-08-01',
  passengers: '2',
  vehicleType: 'SUV / Diesel',
};

export const useTripStore = create<TripStore>()(
  persist(
    (set) => ({
      form: defaults,
      hydrated: false,
      setField: (key, value) =>
        set((state) => ({ form: { ...state.form, [key]: value } })),
      reset: () => set(() => ({ form: defaults })),
    }),
    {
      name: 'trip-form',
      storage: createJSONStorage(() => AsyncStorage),
      onRehydrateStorage: () => () => {
        set({ hydrated: true });
      },
    }
  )
);
