import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { api, query } from '../api';
import { useSession } from '../session';
import { useWhere } from '../location';
import { KINDS, distM, distance, kindName } from '../format';
import { Card, Chip, Field, Label, Muted, Photo, Row, Screen, T, Tag, TopBar } from '../ui';
import { C } from '../theme';

const KM = 15;

// Everything within a ride, nearest first.
export default function Search() {
  const { user } = useSession();
  const { where } = useWhere({ watch: false });
  const [q, setQ] = useState('');
  const [kind, setKind] = useState(null);
  const [places, setPlaces] = useState(null);
  const at = where ?? user?.area;

  useEffect(() => {
    if (!at) return undefined;
    const t = setTimeout(() => {
      api(`/places?${query({ lat: at.lat, lng: at.lng, km: KM, q, kind })}`)
        .then((r) => setPlaces(r.places.sort((a, b) => distM(a, at) - distM(b, at))), () => setPlaces([]));
    }, 250);
    return () => clearTimeout(t);
  }, [q, kind, at?.lat, at?.lng]);

  return (
    <Screen>
      <TopBar title="Search" />
      <Field value={q} onChangeText={setQ} placeholder="Search places, finds, dishes" autoFocus returnKeyType="search" accessibilityLabel="Search" />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginHorizontal: -12 }}>
        {KINDS.map(([v, label]) => <Chip key={v} title={label} on={kind === v} onPress={() => setKind(kind === v ? null : v)} />)}
      </View>
      {places && <Label>{places.length === 1 ? '1 place' : `${places.length} places`}</Label>}
      {places?.length === 0 && <Muted>Nobody has marked this yet. If you know a spot, add it.</Muted>}
      {places?.length > 0 && (
        <Card style={{ paddingHorizontal: 14 }}>
          {places.map((p, i) => (
            <Row key={p.id} onPress={() => router.push(`/place/${p.id}`)} style={i && { borderTopWidth: 1, borderTopColor: C.hair }}>
              <Photo src={p.photo} style={{ width: 52, height: 52, borderRadius: 10 }} />
              <View style={{ flex: 1, gap: 2 }}>
                <T w="semibold" numberOfLines={1}>{p.name}</T>
                <Muted style={{ fontSize: 13 }}>{p.price ? `${p.price}, ` : ''}{kindName(p.kind)}, {distance(distM(p, at))}</Muted>
                {p.badge && p.badge !== p.price && <Tag signal={p.signal}>{p.badge}</Tag>}
              </View>
            </Row>
          ))}
        </Card>
      )}
    </Screen>
  );
}
