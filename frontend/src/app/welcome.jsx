import { View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { photoUrl } from '../api';
import MapView from '../map/MapView';
import Wordmark from '../Wordmark';
import { Btn, T } from '../ui';
import { C, R } from '../theme';

const KOCHI = { lat: 9.9795, lng: 76.2835 };
// shortcut: photos from the sample data; use real finds once there are some.
const PINS = [['p-biryani', 0.0004, -0.0024], ['p-yellow-jacket', 0.0028, 0.0012], ['p-mural', -0.0022, 0.0021]]
  .map(([id, dLat, dLng]) => ({ id, lat: KOCHI.lat + dLat, lng: KOCHI.lng + dLng, photo: photoUrl(`/uploads/seed/${id}.jpg`) }));

export default function Welcome() {
  return (
    <View style={{ flex: 1, backgroundColor: C.panel }}>
      <MapView
        view={{ ...KOCHI, zoom: 15.2 }}
        me={KOCHI}
        pins={PINS}
        interactive={false}
        foot={28}
      />
      <SafeAreaView edges={['bottom']} style={{ backgroundColor: C.surface, borderTopLeftRadius: R.sheet, borderTopRightRadius: R.sheet, marginTop: -28 }}>
        <View style={{ padding: 24, paddingTop: 30, gap: 14, width: '100%', maxWidth: 560, alignSelf: 'center' }}>
          <Wordmark size={54} />
          <T style={{ fontSize: 17, lineHeight: 25 }}>
            Kochi has more places than any map shows. See what others found, go there, and add the ones only you know.
          </T>
          <Btn title="Get started" onPress={() => router.push('/signup')} />
          <Btn title="I already have an account" kind="quiet" onPress={() => router.push('/signin')} />
        </View>
      </SafeAreaView>
    </View>
  );
}
