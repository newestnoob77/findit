import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { api } from './api';
import { getRoute } from './route';
import { autoFare, distM, distance, kindName, minutes, time, until } from './format';
import { Avatar, Btn, ErrorText, Icon, Muted, Photo, Press, T, Tag } from './ui';
import { C, R, SIGNAL } from './theme';

const MODES = [['walk', 'Walk'], ['bike', 'Bike'], ['auto', 'Auto']];

// A spot and the ways to get there. `known` is the pin the map already has, so there is something to show at once.
export function useSpot(id, where, known) {
  const [full, setFull] = useState(null);
  const [error, setError] = useState('');
  const [routes, setRoutes] = useState({});
  const [mode, setMode] = useState('walk');
  const place = full?.id === id ? full : known;

  useEffect(() => {
    setFull(null); setError(''); setRoutes({}); setMode('walk');
    if (!id) return undefined;
    let open = true;
    api(`/places/${id}`).then((r) => open && setFull(r.place), (err) => open && setError(err.message));
    return () => { open = false; };
  }, [id]);

  // Once per spot, from where you were when it opened: the public router should not be asked again at every step.
  const ready = Boolean(place && where);
  useEffect(() => {
    if (!ready) return undefined;
    let open = true;
    MODES.forEach(([m]) => getRoute(where, place, m).then((r) => open && setRoutes((x) => ({ ...x, [m]: r })), () => {}));
    return () => { open = false; };
  }, [id, ready]);

  return { place, error, routes, mode, setMode, route: routes[mode] };
}

export default function SpotDetails({ spot, where }) {
  const { place, error, routes, mode, setMode } = spot;
  const sig = place.signal && SIGNAL[place.signal];
  const found = new Date(place.createdAt).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });

  return (
    <>
      <View style={{ flexDirection: 'row', gap: 14, alignItems: 'center' }}>
        <View style={{ flex: 1, gap: 4 }}>
          <T w="bold" style={{ fontSize: 24, letterSpacing: -0.5 }} accessibilityRole="header">{place.name}</T>
          <Muted>{place.price ? <T w="bold" style={{ fontSize: 14 }}>{place.price}</T> : null}{place.price ? ', ' : ''}{kindName(place.kind)}{where ? `, ${distance(distM(place, where))}` : ''}{place.hideExact && !place.foundByMe ? '. Spot hidden to protect it, look around the area' : ''}</Muted>
          {!place.offer && sig && place.badge && place.badge !== place.price && <Tag signal={place.signal} style={{ marginTop: 2 }}>{place.badge}</Tag>}
        </View>
        <Photo src={place.photo} style={{ width: 76, height: 76, borderRadius: R.card }} accessibilityLabel={`Photo of ${place.name}`} />
      </View>
      <ErrorText>{error}</ErrorText>
      {place.offer && (
        <View style={st.offer}>
          <Icon name="tag" color={C.offer} />
          <View style={{ flex: 1 }}>
            <T w="bold" style={{ color: C.offerText }}>{place.offer.headline}</T>
            <Muted style={{ fontSize: 13 }}>{until(place.offer.endsAt)}</Muted>
          </View>
        </View>
      )}
      {where && (
        <View style={{ flexDirection: 'row', gap: 8 }} accessibilityRole="radiogroup">
          {MODES.map(([m, label]) => {
            const r = routes[m];
            const on = m === mode;
            return (
              <Press key={m} onPress={() => setMode(m)} accessibilityRole="radio" accessibilityState={{ selected: on }}
                style={[st.mode, on && { backgroundColor: C.brandTint, borderColor: C.brand }]}>
                <Icon name={m} size={18} color={on ? C.brandInk : C.ink} />
                <T w="bold" style={{ fontSize: 14.5 }}>{r ? minutes(r.seconds) : '…'}</T>
                <T style={{ fontSize: 12, color: C.muted }}>{m === 'auto' && r ? `Auto, about ₹${autoFare(r.metres)}` : label}</T>
              </Press>
            );
          })}
        </View>
      )}
      <Btn title={where ? 'Start walking' : 'Turn on location for directions'} icon="walk" disabled={!where}
        onPress={() => router.push(`/walk/${place.id}`)} />
      {place.note ? <T style={{ lineHeight: 22 }}>{place.note}</T> : null}
      {place.products?.length > 0 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
          {place.products.map((p) => (
            <View key={p.id} style={{ width: 120, gap: 4, opacity: p.soldOut ? 0.55 : 1 }}>
              <Photo src={p.photo} style={{ width: 120, height: 120, borderRadius: 12 }} />
              <T w="semibold" style={{ fontSize: 13.5 }} numberOfLines={1}>{p.name}</T>
              <T style={{ fontSize: 12.5, color: C.muted }}>
                {p.soldOut ? 'Sold out' : p.price}{p.wasPrice && !p.soldOut ? <T style={{ fontSize: 12.5, color: C.muted, textDecorationLine: 'line-through' }}>{` ${p.wasPrice}`}</T> : null}
              </T>
            </View>
          ))}
        </ScrollView>
      )}
      {place.events?.map((e) => (
        <View key={e.id} style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
          <Icon name="music" color={C.live} />
          <T style={{ flex: 1 }}><T w="semibold">{e.title}</T>, {new Date(e.startsAt) <= new Date() ? 'on now' : time(e.startsAt)}</T>
        </View>
      ))}
      {place.foundBy && (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Avatar name={place.foundBy.name} size={26} me={place.foundByMe} />
          <Muted style={{ fontSize: 13 }}>First found by <T w="semibold" style={{ fontSize: 13 }}>{place.foundByMe ? 'you' : place.foundBy.name}</T> in {found}</Muted>
        </View>
      )}
    </>
  );
}

const st = StyleSheet.create({
  offer: { flexDirection: 'row', gap: 12, alignItems: 'center', padding: 14, borderRadius: R.ctl, backgroundColor: C.offerTint },
  mode: { flex: 1, alignItems: 'center', gap: 2, paddingVertical: 10, borderRadius: R.ctl, backgroundColor: C.surface2, borderWidth: 1.5, borderColor: 'transparent' },
});
