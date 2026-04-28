import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type ChecklistItemData = {
  id: string;
  label: string;
  note?: string;
  checked: boolean;
};

export type ChecklistRecord = {
  equipment: ChecklistItemData[];
  vehicle: ChecklistItemData[];
};

type ChecklistStore = {
  records: Record<string, ChecklistRecord>;
  hydrated: boolean;
  toggleEquipment: (key: string, id: string) => void;
  toggleVehicle: (key: string, id: string) => void;
  reset: (key: string) => void;
  setRecord: (key: string, record: ChecklistRecord) => void;
};

export const equipmentSeed: ChecklistItemData[] = [
  { id: 'triangle', label: 'Triangle de présignalisation', note: 'Accessible rapidement', checked: false },
  { id: 'gilets', label: 'Gilets réfléchissants', note: '1 par occupant idéalement', checked: false },
  { id: 'secours', label: 'Trousse de secours', checked: false },
  { id: 'roue', label: 'Roue de secours / kit anti-crevaison', checked: false },
];

export const vehicleSeed: ChecklistItemData[] = [
  { id: 'pneus', label: 'Pression pneus + roue secours', note: 'Adapter selon charge', checked: false },
  { id: 'freins', label: 'Freins et niveau de liquide de frein', checked: false },
  { id: 'feux', label: 'Feux et clignotants', checked: false },
  { id: 'essuie', label: 'Essuie-glaces + lave-glace', checked: false },
  { id: 'fluides', label: 'Niveau huile et liquide de refroidissement', checked: false },
];

const toggleById = (list: ChecklistItemData[], id: string) =>
  list.map((item) => (item.id === id ? { ...item, checked: !item.checked } : item));

const ensureRecord = (records: Record<string, ChecklistRecord>, key: string): ChecklistRecord => {
  return records[key] ?? { equipment: equipmentSeed, vehicle: vehicleSeed };
};

export const useChecklistStore = create<ChecklistStore>()(
  persist(
    (set) => ({
      records: { default: { equipment: equipmentSeed, vehicle: vehicleSeed } },
      hydrated: false,
      toggleEquipment: (key, id) =>
        set((state) => {
          const record = ensureRecord(state.records, key);
          return {
            records: {
              ...state.records,
              [key]: { ...record, equipment: toggleById(record.equipment, id) },
            },
          };
        }),
      toggleVehicle: (key, id) =>
        set((state) => {
          const record = ensureRecord(state.records, key);
          return {
            records: {
              ...state.records,
              [key]: { ...record, vehicle: toggleById(record.vehicle, id) },
            },
          };
        }),
      reset: (key) =>
        set((state) => ({
          records: {
            ...state.records,
            [key]: { equipment: equipmentSeed, vehicle: vehicleSeed },
          },
        })),
      setRecord: (key, record) =>
        set((state) => ({
          records: {
            ...state.records,
            [key]: record,
          },
        })),
    }),
    {
      name: 'checklist-store',
      storage: createJSONStorage(() => AsyncStorage),
      onRehydrateStorage: () => () => {
        set({ hydrated: true });
      },
    }
  )
);
