import { Tabs } from 'expo-router';
import NavBar from '../../NavBar';

// The tabs stay loaded, so coming back to the map never reloads it.
export default function TabsLayout() {
  return (
    <Tabs tabBar={(p) => <NavBar {...p} />} screenOptions={{ headerShown: false }}>
      <Tabs.Screen name="map" />
      <Tabs.Screen name="discoveries" />
      <Tabs.Screen name="profile" />
    </Tabs>
  );
}
