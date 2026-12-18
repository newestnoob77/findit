import { ScrollView, StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MapView from '../../map/MapView';
import SpotDetails, { useSpot } from '../../SpotDetails';
import { photoUrl } from '../../api';
import { useWhere } from '../../location';
import { H1, IconBtn, Loading, Muted, Screen, TopBar } from '../../ui';
import { C, R } from '../../theme';

// A spot opened from a list (search, events, discoveries). On the map itself, SpotSheet shows the same details.
export default function Spot() {
  const { id } = useLocalSearchParams();
  const insets = useSafeAreaInsets();
  const { where } = useWhere({ watch: false });
  const spot = useSpot(id, where);
  const { place, error, route } = spot;

  if (!place) return error ? <Screen><TopBar /><H1>Can’t open this spot</H1><Muted>{error}</Muted></Screen> : <Loading />;

  const pin = { id: place.id, lat: place.lat, lng: place.lng, photo: photoUrl(place.photo), badge: place.badge, signal: place.signal };
  const points = [[place.lng, place.lat], ...(where ? [[where.lng, where.lat]] : [])];

  return (
    <View style={{ flex: 1, backgroundColor: C.panel }}>
      <View style={{ height: '42%' }}>
        <MapView
          fit={{ points: route ? route.coords : points, padding: { top: 90, bottom: 68, left: 50, right: 50 }, maxZoom: 16.5 }}
          view={where ? null : { lat: place.lat, lng: place.lng, zoom: 16 }}
          route={route?.coords}
          pins={[pin]}
          me={where}
          foot={24}
        />
        <View style={[st.mapTop, { top: insets.top + 10 }]} pointerEvents="box-none">
          <IconBtn name="back" label="Back" onPress={() => (router.canGoBack() ? router.back() : router.replace('/map'))} />
        </View>
      </View>
      <ScrollView style={st.sheet} contentContainerStyle={{ padding: 20, paddingBottom: insets.bottom + 24, gap: 16 }}>
        <SpotDetails spot={spot} where={where} />
      </ScrollView>
    </View>
  );
}

const st = StyleSheet.create({
  mapTop: { position: 'absolute', left: 16, right: 16, flexDirection: 'row' },
  sheet: { flex: 1, marginTop: -24, backgroundColor: C.surface, borderTopLeftRadius: R.sheet, borderTopRightRadius: R.sheet },
});
