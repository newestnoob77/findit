import { View } from 'react-native';
import { router } from 'expo-router';
import { askForLocation } from '../../location';
import { Btn, H1, Icon, Muted, Screen } from '../../ui';
import { C } from '../../theme';

// Asks once, says why in one sentence, and works without it: the map still opens.
export default function LocationStep() {
  const next = () => router.push('/onboarding/area');
  return (
    <Screen style={{ alignItems: 'center', paddingTop: 48 }}>
      <View style={{ width: 200, height: 200, borderRadius: 100, backgroundColor: C.panel, alignItems: 'center', justifyContent: 'center' }}>
        <View style={{ width: 130, height: 130, borderRadius: 65, backgroundColor: C.brandTint, alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: C.brand, borderWidth: 4, borderColor: '#FFFFFF' }} />
        </View>
        <View style={{ position: 'absolute', right: 26, top: 30 }}><Icon name="walk" size={26} color={C.brandInk} /></View>
      </View>
      <H1 style={{ textAlign: 'center', marginTop: 12 }}>See what’s around you</H1>
      <Muted style={{ textAlign: 'center', maxWidth: 340 }}>
        findit uses your location while the app is open, to show what is near and how to get there. It never saves where you walk.
      </Muted>
      <View style={{ marginTop: 'auto', alignSelf: 'stretch', gap: 10 }}>
        <Btn title="Allow location" onPress={async () => { await askForLocation(); next(); }} />
        <Btn title="Not now" kind="quiet" onPress={next} />
      </View>
    </Screen>
  );
}
