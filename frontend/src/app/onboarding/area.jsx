import { useState } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import MapView from '../../map/MapView';
import { api } from '../../api';
import { useSession } from '../../session';
import { useWhere } from '../../location';
import { Btn, Chip, ErrorText, H1, Muted, Screen, TopBar } from '../../ui';
import { R } from '../../theme';

// shortcut: a fixed list of Kochi areas; add place search (geocoding) when findit opens other cities.
const AREAS = [
  ['Ernakulam', 9.979, 76.283], ['Fort Kochi', 9.9658, 76.2421], ['Kaloor', 9.9968, 76.299],
  ['Edappally', 10.0261, 76.3125], ['Vyttila', 9.9665, 76.3189], ['Kakkanad', 10.0159, 76.3419],
];

export default function AreaStep() {
  const { user, setUser } = useSession();
  const { where } = useWhere({ watch: false });
  const start = user?.area ?? { name: 'Ernakulam', lat: 9.979, lng: 76.283 };
  const [area, setArea] = useState(start);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const options = [...(where ? [['Where I am now', where.lat, where.lng]] : []), ...AREAS];

  async function save() {
    setBusy(true);
    try {
      setUser((await api('/me', { area }, 'PATCH')).user);
      router.replace('/map');
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <Screen>
      <TopBar />
      <H1>Where are you most days?</H1>
      <Muted>Your map opens here when location is off.</Muted>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginHorizontal: -12 }}>
        {options.map(([name, lat, lng]) => (
          <Chip key={name} title={name} on={area.name === name} onPress={() => setArea({ name, lat, lng })} />
        ))}
      </View>
      <View style={{ flex: 1, minHeight: 220, borderRadius: R.card, overflow: 'hidden' }}>
        <MapView view={{ lat: area.lat, lng: area.lng, zoom: 13 }} me={{ lat: area.lat, lng: area.lng }} interactive={false} />
      </View>
      <ErrorText>{error}</ErrorText>
      <Btn title="Open the map" onPress={save} busy={busy} />
    </Screen>
  );
}
