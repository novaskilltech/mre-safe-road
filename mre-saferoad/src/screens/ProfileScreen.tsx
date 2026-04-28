import React from 'react';
import { Text, StyleSheet, View, TouchableOpacity, TextInput, Alert } from 'react-native';
import Screen from '../components/Screen';
import Card from '../components/Card';
import SectionTitle from '../components/SectionTitle';
import PrimaryButton from '../components/PrimaryButton';
import { palette } from '../theme/colors';
import { useProfileStore } from '../state/profileStore';
import HydrationGate from '../components/HydrationGate';
import SecondaryButton from '../components/SecondaryButton';
import { useChecklistStore, equipmentSeed, vehicleSeed } from '../state/checklistStore';
import { showToast } from '../utils/toast';
import { fetchVehicles, createVehicle } from '../services/vehicles';
import { useAuthStore } from '../state/authStore';

export default function ProfileScreen() {
  const { profile, vehicles, selectedVehicleId, selectVehicle, hydrated, setProfile, addVehicle } = useProfileStore();
  const { records } = useChecklistStore();
  const ensureUser = useAuthStore((s) => s.ensureUser);
  const setVehicles = useProfileStore((s) => s.setVehicles);
  const [newVehicle, setNewVehicle] = React.useState({
    label: '',
    type: '',
    fuel: '',
    plate: '',
  });
  const [profileErrors, setProfileErrors] = React.useState<{ firstName?: boolean; lastName?: boolean; country?: boolean }>(
    {}
  );
  const [vehicleErrors, setVehicleErrors] = React.useState<{ label?: boolean; type?: boolean; fuel?: boolean }>({});

  const completionFor = (vehicleId: string) => {
    const record = records[vehicleId] ?? { equipment: equipmentSeed, vehicle: vehicleSeed };
    const total = record.equipment.length + record.vehicle.length;
    const checked =
      record.equipment.filter((i) => i.checked).length + record.vehicle.filter((i) => i.checked).length;
    const done = checked === total;
    return { done, checked, total };
  };

  const handleProfileSave = () => {
    const errors = {
      firstName: !profile.firstName.trim(),
      lastName: !profile.lastName.trim(),
      country: !profile.country.trim(),
    };
    setProfileErrors(errors);
    if (errors.firstName || errors.lastName || errors.country) {
      Alert.alert('Champs requis', 'Prénom, nom et pays sont obligatoires.');
      return;
    }
    setProfileErrors({});
    showToast('Profil sauvegardé.');
  };

  React.useEffect(() => {
    ensureUser().then(async () => {
      try {
        const remote = await fetchVehicles();
        if (remote.length) {
          setVehicles(remote);
        }
      } catch (e) {
        console.warn('Vehicles sync failed', e);
      }
    });
  }, [ensureUser, setVehicles]);

  return (
    <HydrationGate hydrated={hydrated} message="Chargement du profil…">
      <Screen>
        <SectionTitle label="Profil utilisateur" />
        <Card style={styles.card}>
          <Text style={styles.label}>Prénom</Text>
          <TextInput
            style={[styles.input, profileErrors.firstName && styles.inputError]}
            value={profile.firstName}
            onChangeText={(v) => setProfile({ firstName: v })}
            placeholder="Prénom"
            placeholderTextColor={palette.muted}
          />
          {profileErrors.firstName && <Text style={styles.errorText}>Prénom requis</Text>}

          <Text style={styles.label}>Nom</Text>
          <TextInput
            style={[styles.input, profileErrors.lastName && styles.inputError]}
            value={profile.lastName}
            onChangeText={(v) => setProfile({ lastName: v })}
            placeholder="Nom"
            placeholderTextColor={palette.muted}
          />
          {profileErrors.lastName && <Text style={styles.errorText}>Nom requis</Text>}

          <Text style={styles.label}>Pays de résidence</Text>
          <TextInput
            style={[styles.input, profileErrors.country && styles.inputError]}
            value={profile.country}
            onChangeText={(v) => setProfile({ country: v })}
            placeholder="Pays"
            placeholderTextColor={palette.muted}
          />
          {profileErrors.country && <Text style={styles.errorText}>Pays requis</Text>}

          <PrimaryButton label="Enregistrer le profil" onPress={handleProfileSave} />
        </Card>

        <Card>
          <SectionTitle label="Véhicules enregistrés" />
          {vehicles.map((veh) => {
            const selected = veh.id === selectedVehicleId;
            const completion = completionFor(veh.id);
            return (
              <TouchableOpacity key={veh.id} style={styles.vehicleRow} onPress={() => selectVehicle(veh.id)}>
                <View style={styles.vehicleTexts}>
                  <Text style={styles.value}>{veh.label}</Text>
                  <Text style={styles.meta}>
                    {veh.type} · {veh.fuel} {veh.plate ? `· ${veh.plate}` : ''}
                  </Text>
                  <Text style={completion.done ? styles.tagComplete : styles.tagPending}>
                    {completion.done
                      ? 'Check-list complète'
                      : `Check-list : ${completion.checked}/${completion.total}`}
                  </Text>
                </View>
                <Text style={[styles.tag, selected && styles.tagSelected]}>{selected ? 'Sélectionné' : 'Sélectionner'}</Text>
              </TouchableOpacity>
            );
          })}
          <View style={styles.card}>
            <Text style={styles.label}>Ajouter un véhicule</Text>
            <TextInput
              style={[styles.input, vehicleErrors.label && styles.inputError]}
              value={newVehicle.label}
              onChangeText={(v) => setNewVehicle((s) => ({ ...s, label: v }))}
              placeholder="Label (ex: SUV familial)"
              placeholderTextColor={palette.muted}
            />
            {vehicleErrors.label && <Text style={styles.errorText}>Label requis</Text>}
            <TextInput
              style={[styles.input, vehicleErrors.type && styles.inputError]}
              value={newVehicle.type}
              onChangeText={(v) => setNewVehicle((s) => ({ ...s, type: v }))}
              placeholder="Type (SUV, Compacte...)"
              placeholderTextColor={palette.muted}
            />
            {vehicleErrors.type && <Text style={styles.errorText}>Type requis</Text>}
            <TextInput
              style={[styles.input, vehicleErrors.fuel && styles.inputError]}
              value={newVehicle.fuel}
              onChangeText={(v) => setNewVehicle((s) => ({ ...s, fuel: v }))}
              placeholder="Carburant (Essence, Diesel...)"
              placeholderTextColor={palette.muted}
            />
            {vehicleErrors.fuel && <Text style={styles.errorText}>Carburant requis</Text>}
            <TextInput
              style={styles.input}
              value={newVehicle.plate}
              onChangeText={(v) => setNewVehicle((s) => ({ ...s, plate: v }))}
              placeholder="Plaque (optionnel)"
              placeholderTextColor={palette.muted}
            />
            <PrimaryButton
              label="Ajouter et sélectionner"
              onPress={() => {
                const errors = {
                  label: !newVehicle.label.trim(),
                  type: !newVehicle.type.trim(),
                  fuel: !newVehicle.fuel.trim(),
                };
                setVehicleErrors(errors);
                if (errors.label || errors.type || errors.fuel) {
                  Alert.alert('Champs requis', 'Label, type et carburant sont obligatoires.');
                  return;
                }
                setVehicleErrors({});
                const id = `veh-${Date.now()}`;
                const vehicle = { ...newVehicle, id };
                addVehicle(vehicle);
                selectVehicle(id);
                createVehicle({ ...newVehicle })
                  .then((v) => {
                    setVehicles([...vehicles, { ...v }]);
                    selectVehicle(v.id);
                  })
                  .catch((err) => console.warn('Vehicle backend create failed', err));
                setNewVehicle({ label: '', type: '', fuel: '', plate: '' });
                showToast('Véhicule ajouté et sélectionné.');
              }}
            />
            <SecondaryButton label="Vider le formulaire" onPress={() => setNewVehicle({ label: '', type: '', fuel: '', plate: '' })} />
          </View>
        </Card>

        <Card>
          <SectionTitle label="Historique" />
          <View style={styles.row}>
            <Text style={styles.value}>Été 2024 - Lyon → Tanger</Text>
            <Text style={styles.tag}>Check-list complétée</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.value}>Hiver 2024 - Bruxelles → Nador</Text>
            <Text style={styles.tag}>Notifications envoyées</Text>
          </View>
        </Card>
      </Screen>
    </HydrationGate>
  );
}

const styles = StyleSheet.create({
  card: { gap: 8 },
  label: { color: palette.muted, fontSize: 14 },
  value: { color: palette.text, fontSize: 16, fontWeight: '700' },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  tag: { color: palette.primary, fontSize: 13, fontWeight: '700' },
  tagSelected: { color: palette.secondary },
  vehicleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
  },
  vehicleTexts: { flex: 1 },
  meta: { color: palette.muted, fontSize: 14 },
  input: {
    backgroundColor: '#1C2533',
    borderRadius: 10,
    padding: 12,
    color: palette.text,
    borderWidth: 1,
    borderColor: palette.border,
  },
  inputError: {
    borderColor: palette.danger,
  },
  errorText: {
    color: palette.danger,
    fontSize: 12,
    marginTop: -4,
    marginBottom: 6,
  },
});
