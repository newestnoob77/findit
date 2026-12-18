import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MapView from '../../map/MapView';
import { api, photoUrl } from '../../api';
import { useWhere } from '../../location';
import { getRoute, instruction } from '../../route';
import { distM, distance, minutes, time } from '../../format';
import { Btn, Icon, Loading, T } from '../../ui';
import { C, R, shadow } from '../../theme';

const ARRIVED_M = 30;
const REROUTE_M = 60;

// Turn-by-turn walking: the next turn on top, time left at the bottom, the route redrawn as you go.
export default function Walking() {
  const { id } = useLocalSearchParams();
  const insets = useSafeAreaInsets();
  const { where } = useWhere();
  const [place, setPlace] = useState();
  const [route, setRoute] = useState();
  const [cardHeight, setCardHeight] = useState(0);
  const routedFrom = useRef(null);

  useEffect(() => { api(`/places/${id}`).then((r) => setPlace(r.place), () => router.back()); }, [id]);

  useEffect(() => {
    if (!place || !where) return;
    if (routedFrom.current && distM(routedFrom.current, where) < REROUTE_M) return;
    routedFrom.current = where;
    getRoute(where, place, 'walk').then(setRoute, () => {});
  }, [place, where]);

  if (!place || !where) return <Loading />;

  const arrived = distM(where, place) <= ARRIVED_M;
  const left = route?.metres ?? distM(where, place);
  // The next turn is the first step after the one you are closest to.
  const steps = route?.steps ?? [];
  const near = steps.reduce((best, s, i) => (distM(s, where) < distM(steps[best], where) ? i : best), 0);
  const next = steps[Math.min(near + 1, steps.length - 1)];
  const secondsLeft = route?.seconds ?? left / 1.3; // the route is redrawn every 60 m, so its time stays current

  return (
    <View style={{ flex: 1, backgroundColor: C.panel }}>
      <MapView
        fly={{ lat: where.lat, lng: where.lng, zoom: 17 }}
        route={route?.coords}
        pins={[{ id: place.id, lat: place.lat, lng: place.lng, photo: photoUrl(place.photo) }]}
        me={where}
        foot={insets.bottom + 18 + cardHeight}
      />
      <View style={[st.turn, { top: insets.top + 10 }]}>
        <View style={{ transform: [{ scaleX: next?.modifier?.includes('left') ? -1 : 1 }] }}><Icon name="turn" size={26} color={C.onSolid} /></View>
        <View style={{ flex: 1 }}>
          <T w="bold" style={{ color: C.onSolid, fontSize: 17 }} numberOfLines={2}>{arrived ? `You’re at ${place.name}` : instruction(next)}</T>
          {!arrived && next && <T style={{ color: '#C9CCD3', fontSize: 13 }}>in {distance(distM(where, next))}</T>}
        </View>
      </View>
      <View style={[st.card, { bottom: insets.bottom + 18 }]} onLayout={(e) => setCardHeight(e.nativeEvent.layout.height)}>
        {arrived ? (
          <>
            <T w="bold" style={{ fontSize: 22 }}>You made it</T>
            <T style={{ color: C.muted }}>Have a look around. Found something new nearby? Add it.</T>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Btn title="Add a find" icon="camera" onPress={() => router.replace('/add')} style={{ flex: 1 }} />
              <Btn title="Done" kind="quiet" onPress={() => router.back()} />
            </View>
          </>
        ) : (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View style={{ flex: 1 }}>
              <T w="bold" style={{ fontSize: 28, letterSpacing: -0.6 }}>{minutes(secondsLeft)}</T>
              <T style={{ color: C.muted, fontSize: 13 }}>{distance(left)} left, arrive {time(Date.now() + secondsLeft * 1000)}</T>
            </View>
            <Btn title="End" kind="quiet" small onPress={() => router.back()} />
          </View>
        )}
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  turn: { position: 'absolute', left: 16, right: 16, flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: R.card, backgroundColor: C.solid, ...shadow },
  card: { position: 'absolute', left: 16, right: 16, gap: 10, padding: 18, borderRadius: R.card, backgroundColor: C.surface, ...shadow },
});
