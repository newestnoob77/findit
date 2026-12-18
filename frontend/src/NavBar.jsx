import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSession } from './session';
import { Avatar, Glide, Icon, Press, SPRING, T } from './ui';
import { C, shadow } from './theme';

// How much room a tab screen leaves at the bottom (above the safe area) so nothing hides behind the bar.
export const NAV_SPACE = 92;

// [id, label, icon, route, params]. The gap in the middle is the add button.
const ITEMS = [
  ['mine', 'My map', 'compass', 'map', { mode: 'mine' }],
  ['global', 'Global', 'map', 'map', { mode: 'global' }],
  null,
  ['discoveries', 'Discoveries', 'flag', 'discoveries'],
  ['profile', 'You', null, 'profile'],
];

// The floating bar under every tab. A screen hides it with tabBarStyle: { display: 'none' }, and it slides away.
export default function NavBar({ state, descriptors }) {
  const insets = useSafeAreaInsets();
  const { user } = useSession();
  const route = state.routes[state.index];
  const hidden = descriptors[route.key].options.tabBarStyle?.display === 'none';
  const on = route.name === 'map' ? route.params?.mode ?? 'global' : route.name;
  const down = useSharedValue(0);
  useEffect(() => { down.set(withSpring(hidden ? 1 : 0, SPRING)); }, [hidden, down]);
  const slide = useAnimatedStyle(() => ({ transform: [{ translateY: down.get() * 160 }] }));

  return (
    <Animated.View style={[st.wrap, { bottom: insets.bottom + 14 }, slide]} pointerEvents={hidden ? 'none' : 'box-none'}
      aria-hidden={hidden} importantForAccessibility={hidden ? 'no-hide-descendants' : 'auto'}>
      <View style={st.bar} accessibilityRole="tablist">
        <Glide index={ITEMS.findIndex((x) => x?.[0] === on)} count={ITEMS.length} inset={5} style={st.glide} />
        {ITEMS.map((item) => {
          if (!item) {
            return (
              <View key="add" style={st.item}>
                <Press style={st.add} onPress={() => router.push('/add')} accessibilityRole="button" accessibilityLabel="Add a find">
                  <Icon name="plus" size={22} color={C.onCta} width={2.4} />
                </Press>
              </View>
            );
          }
          const [id, label, icon, name, params] = item;
          const color = id === on ? C.brandInk : C.muted;
          return (
            <Pressable key={id} style={st.item} onPress={() => router.navigate({ pathname: `/${name}`, params })} accessibilityRole="tab" accessibilityState={{ selected: id === on }} accessibilityLabel={label}>
              {icon ? <Icon name={icon} size={21} color={color} /> : <Avatar name={user?.fullName} size={21} me={id === on} />}
              <T w="semibold" style={{ fontSize: 10.5, color }} numberOfLines={1}>{label}</T>
            </Pressable>
          );
        })}
      </View>
    </Animated.View>
  );
}

const st = StyleSheet.create({
  wrap: { position: 'absolute', left: 14, right: 14, alignItems: 'center' },
  bar: { flexDirection: 'row', width: '100%', maxWidth: 440, padding: 5, borderRadius: 26, backgroundColor: C.surface, ...shadow },
  glide: { backgroundColor: C.brandTint, borderRadius: 21 },
  item: { flex: 1, height: 54, alignItems: 'center', justifyContent: 'center', gap: 4 },
  add: { width: 46, height: 46, borderRadius: 23, backgroundColor: C.cta, alignItems: 'center', justifyContent: 'center' },
});
