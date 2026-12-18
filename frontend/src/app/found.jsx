import { useEffect, useRef, useState } from 'react';
import { Animated, Share, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import MapView from '../map/MapView';
import { api, photoUrl } from '../api';
import { Btn, Muted, Photo, T } from '../ui';
import { C, R, shadow } from '../theme';

// The one celebration in the app: the print drops in and the stamp lands.
export default function FirstFind() {
  const { id, n, title } = useLocalSearchParams();
  const [place, setPlace] = useState();
  const drop = useRef(new Animated.Value(0)).current;
  const stamp = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    api(`/places/${id}`).then((r) => setPlace(r.place), () => {});
  }, [id]);

  useEffect(() => {
    if (!place) return;
    Animated.sequence([
      Animated.spring(drop, { toValue: 1, useNativeDriver: true, speed: 10, bounciness: 8 }),
      Animated.spring(stamp, { toValue: 1, useNativeDriver: true, speed: 14, bounciness: 14 }),
    ]).start();
  }, [place, drop, stamp]);

  const share = () => Share.share({ message: `I just found ${place?.name} on findit. First on the map.` }).catch(() => {});

  return (
    <View style={{ flex: 1, backgroundColor: C.panel }}>
      <View style={{ flex: 1 }}>
        {place && (
          <MapView view={{ lat: place.lat, lng: place.lng, zoom: 15.5 }} interactive={false} foot={24}
            pins={[{ id: place.id, lat: place.lat, lng: place.lng, photo: photoUrl(place.photo), mine: true }]} />
        )}
        {place && (
          <Animated.View style={{
            position: 'absolute', alignSelf: 'center', top: '18%', opacity: drop,
            transform: [{ translateY: drop.interpolate({ inputRange: [0, 1], outputRange: [-40, 0] }) }, { rotate: '-4deg' }],
          }}>
            <View style={{ backgroundColor: '#FFFFFF', padding: 10, paddingBottom: 14, borderRadius: 6, gap: 8, ...shadow }}>
              <Photo src={place.photo} style={{ width: 180, height: 180, borderRadius: 3 }} />
              <T w="semibold" style={{ fontSize: 13, textAlign: 'center', width: 180 }} numberOfLines={1}>{place.name}</T>
            </View>
            <Animated.View style={{
              position: 'absolute', right: -34, bottom: -18, width: 84, height: 84, borderRadius: 42,
              borderWidth: 3, borderColor: C.brand, backgroundColor: 'rgba(255,255,255,0.92)', alignItems: 'center', justifyContent: 'center',
              opacity: stamp, transform: [{ scale: stamp.interpolate({ inputRange: [0, 1], outputRange: [2, 1] }) }, { rotate: '12deg' }],
            }}>
              <T w="bold" style={{ color: C.brand, fontSize: 15, textAlign: 'center', lineHeight: 16 }}>First{'\n'}find</T>
            </Animated.View>
          </Animated.View>
        )}
      </View>
      <SafeAreaView edges={['bottom']} style={{ backgroundColor: C.surface, borderTopLeftRadius: R.sheet, borderTopRightRadius: R.sheet, marginTop: -24 }}>
        <View style={{ padding: 22, gap: 14, maxWidth: 560, width: '100%', alignSelf: 'center' }}>
          <T w="bold" style={{ fontSize: 26, letterSpacing: -0.5 }}>You found it first</T>
          <Muted>{place ? `${place.name} is on the map with your name on it.${n > 1 ? ` That’s ${n} first finds.` : ''}` : ' '}</Muted>
          {title ? <T w="semibold" style={{ color: C.brandInk }}>{`You’re a ${title} now. Others will see it next to your name.`}</T> : null}
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Btn title="Share" icon="share" kind="quiet" onPress={share} style={{ flex: 1 }} />
            <Btn title="Back to the map" onPress={() => router.dismissTo('/map')} style={{ flex: 1.4 }} />
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
}
