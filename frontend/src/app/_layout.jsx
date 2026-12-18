import { useEffect } from 'react';
import { Stack, router, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  useFonts, InstrumentSans_400Regular, InstrumentSans_500Medium, InstrumentSans_600SemiBold, InstrumentSans_700Bold,
} from '@expo-google-fonts/instrument-sans';
import { SessionProvider, homeFor, useSession } from '../session';
import { Loading } from '../ui';
import { C } from '../theme';

const GUEST = ['welcome', 'signin', 'signup'];

// Keeps people where they belong: signed-out people on the welcome screens, new accounts in onboarding.
function Guard() {
  const { user } = useSession();
  const [top] = useSegments();
  useEffect(() => {
    if (user === undefined) return;
    const guest = GUEST.includes(top);
    if (!user && !guest) router.replace('/welcome');
    else if (user && guest) router.replace(homeFor(user));
    else if (user && !user.area && top !== 'onboarding') router.replace('/onboarding/location');
  }, [user, top]);
  return null;
}

export default function Layout() {
  const [fontsReady] = useFonts({ InstrumentSans_400Regular, InstrumentSans_500Medium, InstrumentSans_600SemiBold, InstrumentSans_700Bold });
  return (
    <GestureHandlerRootView><SafeAreaProvider>
      <SessionProvider>
        <StatusBar style="dark" />
        {fontsReady ? (
          <>
            <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.bg }, animation: 'slide_from_right' }}>
              <Stack.Screen name="found" options={{ animation: 'fade', gestureEnabled: false }} />
            </Stack>
            <Guard />
          </>
        ) : <Loading />}
      </SessionProvider>
    </SafeAreaProvider></GestureHandlerRootView>
  );
}
