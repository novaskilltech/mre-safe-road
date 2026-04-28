import React from 'react';
import { Text, StyleSheet, Alert } from 'react-native';
import Screen from '../components/Screen';
import Card from '../components/Card';
import SectionTitle from '../components/SectionTitle';
import ChecklistItem from '../components/ChecklistItem';
import PrimaryButton from '../components/PrimaryButton';
import { palette } from '../theme/colors';
import { equipmentSeed, useChecklistStore, vehicleSeed } from '../state/checklistStore';
import SecondaryButton from '../components/SecondaryButton';
import HydrationGate from '../components/HydrationGate';
import { useProfileStore } from '../state/profileStore';
import { useTripStore } from '../state/tripStore';
import { useNavigation, NavigationProp } from '@react-navigation/native';
import { RootTabParamList } from '../navigation/RootNavigator';
import { saveChecklistRemote, fetchChecklistRemote } from '../services/checklist';
import { showToast } from '../utils/toast';
import { useAuthStore } from '../state/authStore';

export default function ChecklistScreen() {
  const { records, toggleEquipment, toggleVehicle, reset, hydrated, setRecord } = useChecklistStore();
  const { vehicles, selectedVehicleId } = useProfileStore();
  const { form } = useTripStore();
  const navigation = useNavigation<NavigationProp<RootTabParamList>>();
  const ensureUser = useAuthStore((s) => s.ensureUser);

  const selectedVehicle = vehicles.find((v) => v.id === selectedVehicleId);
  const currentKey = selectedVehicleId ?? form.vehicleType ?? 'default';
  const record = records[currentKey] ?? { equipment: equipmentSeed, vehicle: vehicleSeed };

  React.useEffect(() => {
    ensureUser().then(async () => {
      try {
        // Only fetch and apply remote if local is currently empty/default
        const isPristine = !records[currentKey];
        if (isPristine) {
          const remote = await fetchChecklistRemote(selectedVehicleId);
          if (remote) {
            setRecord(currentKey, remote);
          }
        }
      } catch (e) {
        console.warn('Checklist fetch failed', e);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentKey, selectedVehicleId]);

  return (
    <HydrationGate hydrated={hydrated} message="Chargement de la check-list…">
      <Screen>
        <SectionTitle label="Check-list sécurité" />
        <Text style={styles.context}>
          Véhicule : {selectedVehicle?.label ?? form.vehicleType} {selectedVehicle?.plate ? `(${selectedVehicle.plate})` : ''}
        </Text>
        <SecondaryButton
          label="Demander à l’IA"
          onPress={() =>
            navigation.navigate('Assistant', {
              preset: 'Aide-moi à vérifier ma check-list sécurité avant de partir',
            })
          }
        />
        <Card>
          <SectionTitle label="Équipement obligatoire" />
          {record.equipment.map((item) => (
            <ChecklistItem
              key={item.id}
              label={item.label}
              note={item.note}
              checked={item.checked}
              onToggle={() => toggleEquipment(currentKey, item.id)}
            />
          ))}
          <PrimaryButton
            label="Sauvegarder"
            onPress={async () => {
              Alert.alert('Check-list sauvegardée', 'Tes choix sont enregistrés sur cet appareil.');
              try {
                await saveChecklistRemote(selectedVehicleId, record);
                showToast('Synchronisée avec le serveur');
              } catch (e) {
                console.warn('Checklist sync failed', e);
              }
            }}
          />
        </Card>

        <Card>
          <SectionTitle label="Vérifications avant départ" />
          {record.vehicle.map((item) => (
            <ChecklistItem
              key={item.id}
              label={item.label}
              note={item.note}
              checked={item.checked}
              onToggle={() => toggleVehicle(currentKey, item.id)}
            />
          ))}
          <Text style={styles.hint}>Les éléments sont mémorisés en local (AsyncStorage).</Text>
          <SecondaryButton label="Réinitialiser la check-list" onPress={() => reset(currentKey)} />
        </Card>
      </Screen>
    </HydrationGate>
  );
}

const styles = StyleSheet.create({
  context: { color: palette.muted, marginBottom: 8 },
  hint: {
    color: palette.muted,
    marginTop: 8,
    fontSize: 14,
  },
});
