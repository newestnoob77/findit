import { useEffect } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SvgXml } from 'react-native-svg';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { C, F, R, SIGNAL, shadow, shadowSm } from './theme';
import { ICONS } from './icons';
import { photoUrl } from './api';

export function Icon({ name, size = 20, color = C.ink, width = 2 }) {
  const xml = `<svg viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round">${ICONS[name]}</svg>`;
  return <SvgXml xml={xml} width={size} height={size} />;
}

export const T = ({ style, w = 'regular', ...p }) => <Text style={[s.t, { fontFamily: F[w] }, style]} {...p} />;
export const H1 = ({ style, ...p }) => <T w="bold" style={[s.h1, style]} accessibilityRole="header" {...p} />;
export const Muted = ({ style, ...p }) => <T style={[s.muted, style]} {...p} />;
export const Label = ({ style, ...p }) => <T w="semibold" style={[s.label, style]} {...p} />;

// One spring for the whole app, so everything moves the same way. Reanimated skips it when the phone asks for less motion.
export const SPRING = { mass: 0.7, damping: 18, stiffness: 220 };

// A button that gives a little under the finger.
const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
export function Press({ style, ...p }) {
  const scale = useSharedValue(1);
  const give = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));
  return <AnimatedPressable onPressIn={() => scale.set(withSpring(0.95, SPRING))} onPressOut={() => scale.set(withSpring(1, SPRING))}
    style={[style, give]} {...p} />;
}

// The highlight that glides to the chosen item in a row of equal items. Put it first inside the row.
export function Glide({ index, count, inset = 3, style }) {
  const width = useSharedValue(0);
  const at = useSharedValue(index);
  useEffect(() => { at.set(withSpring(index, SPRING)); }, [index, at]);
  const pos = useAnimatedStyle(() => ({ width: width.get() / count, transform: [{ translateX: (at.get() * width.get()) / count }] }));
  return (
    <View style={{ position: 'absolute', top: inset, bottom: inset, left: inset, right: inset }} pointerEvents="none" onLayout={(e) => width.set(e.nativeEvent.layout.width)}>
      <Animated.View style={[{ height: '100%' }, style, pos]} />
    </View>
  );
}

// A screen with the phone's safe area, page padding and optional scrolling.
export function Screen({ children, scroll = true, style, pad = 20, edges = ['top', 'bottom'] }) {
  const body = scroll
    ? <ScrollView contentContainerStyle={[{ padding: pad, gap: 14, flexGrow: 1 }, style]} keyboardShouldPersistTaps="handled">{children}</ScrollView>
    : <View style={[{ flex: 1, padding: pad, gap: 14 }, style]}>{children}</View>;
  return <SafeAreaView style={s.screen} edges={edges}><View style={s.page}>{body}</View></SafeAreaView>;
}

export function Btn({ title, onPress, kind = 'cta', icon, small, busy, disabled, style, label }) {
  const bg = { cta: C.cta, solid: C.solid, quiet: C.surface2, white: C.surface }[kind];
  const fg = kind === 'cta' || kind === 'solid' ? C.onCta : C.ink;
  return (
    <Press
      onPress={onPress}
      disabled={disabled || busy}
      accessibilityRole="button"
      accessibilityLabel={label ?? title}
      style={[s.btn, small && s.btnSm, { backgroundColor: bg, opacity: disabled ? 0.45 : 1 }, style]}
    >
      {busy ? <ActivityIndicator color={fg} /> : (
        <>
          {icon && <Icon name={icon} size={19} color={fg} />}
          {title ? <T w="semibold" style={{ color: fg, fontSize: small ? 14 : 15.5 }}>{title}</T> : null}
        </>
      )}
    </Press>
  );
}

export function IconBtn({ name, onPress, label, style, color = C.ink }) {
  return (
    <Press onPress={onPress} accessibilityRole="button" accessibilityLabel={label} hitSlop={6} style={[s.ibtn, style]}>
      <Icon name={name} size={20} color={color} />
    </Press>
  );
}

export function TopBar({ title, right, onBack = () => (router.canGoBack() ? router.back() : router.replace('/map')) }) {
  return (
    <View style={s.bar}>
      <IconBtn name="back" onPress={onBack} label="Back" style={s.barBtn} />
      <T w="semibold" style={s.barT} numberOfLines={1}>{title}</T>
      <View style={{ minWidth: 40, alignItems: 'flex-end' }}>{right}</View>
    </View>
  );
}

export const Card = ({ style, ...p }) => <View style={[s.card, style]} {...p} />;

// One choice in a row of words. No box until it is chosen, so a row of them stays quiet.
export function Chip({ title, on, onPress }) {
  return (
    <Press onPress={onPress} accessibilityRole="button" accessibilityState={{ selected: !!on }} hitSlop={{ top: 5, bottom: 5 }}
      style={[s.chip, on && { backgroundColor: C.brandTint }]}>
      <T w={on ? 'semibold' : 'medium'} style={{ fontSize: 14.5, color: on ? C.brandInk : C.muted }}>{title}</T>
    </Press>
  );
}

export function Tabs({ options, value, onChange }) {
  return (
    <View style={s.tabs} accessibilityRole="tablist">
      <Glide index={options.findIndex(([v]) => v === value)} count={options.length} style={s.tabOn} />
      {options.map(([v, label]) => (
        <Pressable key={v} onPress={() => onChange(v)} accessibilityRole="tab" accessibilityState={{ selected: v === value }}
          style={s.tab}>
          <T w="semibold" style={{ fontSize: 13.5, color: v === value ? C.ink : C.muted }}>{label}</T>
        </Pressable>
      ))}
    </View>
  );
}

// A small filled label in the colour of its news.
export function Tag({ signal, children, style }) {
  const sig = SIGNAL[signal] ?? SIGNAL.free;
  return (
    <View style={[s.tag, { backgroundColor: sig.bg }, style]}>
      <T w="bold" style={{ fontSize: 11.5, color: sig.on ?? '#FFFFFF' }} numberOfLines={1}>{children}</T>
    </View>
  );
}

export function Field({ label, error, note, style, ...p }) {
  return (
    <View style={{ gap: 6 }}>
      {label ? <Label>{label}</Label> : null}
      <TextInput accessibilityLabel={label} aria-invalid={!!error} placeholderTextColor={C.muted}
        style={[s.field, { fontFamily: F.regular }, error && { borderColor: C.danger }, style]} {...p} />
      {error ? <ErrorText>{error}</ErrorText> : note ? <Muted>{note}</Muted> : null}
    </View>
  );
}

export function Row({ children, style, onPress }) {
  const Box = onPress ? Pressable : View;
  return <Box onPress={onPress} style={[s.row, style]}>{children}</Box>;
}

export function Toggle({ value, onValueChange, label }) {
  return <Switch value={value} onValueChange={onValueChange} accessibilityLabel={label}
    trackColor={{ true: C.cta, false: C.line }} thumbColor="#FFFFFF" />;
}

export const Photo = ({ src, style, ...p }) => (
  <Image source={{ uri: photoUrl(src) }} style={[{ backgroundColor: C.panel }, style]} contentFit="cover" transition={150} {...p} />
);

export function Avatar({ name = '?', size = 36, me }) {
  const initials = name.replace(/[^A-Za-z ._]/g, '').split(/[ ._]+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('') || '?';
  return (
    <View style={[s.av, { width: size, height: size, borderRadius: size / 2 }, me && { backgroundColor: C.brand }]}>
      <T w="bold" style={{ fontSize: size * 0.36, color: me ? '#FFFFFF' : C.brandInk }}>{initials}</T>
    </View>
  );
}

export const ErrorText = ({ children }) => children
  ? <T style={{ color: C.danger, fontSize: 14 }} accessibilityRole="alert">{children}</T>
  : null;

export const Loading = () => <View style={s.center}><ActivityIndicator color={C.brand} /></View>;

export const s = StyleSheet.create({
  t: { color: C.ink, fontSize: 15 },
  h1: { fontSize: 28, letterSpacing: -0.6, lineHeight: 32 },
  muted: { color: C.muted, fontSize: 14, lineHeight: 20 },
  label: { fontSize: 13, color: C.muted },
  screen: { flex: 1, backgroundColor: C.bg },
  page: { flex: 1, width: '100%', maxWidth: 560, alignSelf: 'center' },
  btn: { height: 50, borderRadius: R.btn, paddingHorizontal: 22, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  btnSm: { height: 40, paddingHorizontal: 16 },
  ibtn: { width: 44, height: 44, borderRadius: R.ctl, backgroundColor: C.surface, alignItems: 'center', justifyContent: 'center', ...shadowSm },
  bar: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 44 },
  barBtn: { width: 40, height: 40, borderRadius: 12 },
  barT: { flex: 1, textAlign: 'center', fontSize: 16 },
  card: { backgroundColor: C.surface, borderRadius: R.card, ...shadow },
  chip: { height: 34, paddingHorizontal: 12, borderRadius: R.chip, alignItems: 'center', justifyContent: 'center' },
  tabs: { flexDirection: 'row', padding: 3, borderRadius: R.ctl, backgroundColor: C.surface2 },
  tab: { flex: 1, height: 36, alignItems: 'center', justifyContent: 'center' },
  tabOn: { backgroundColor: C.surface, borderRadius: R.ctl - 3, ...shadowSm },
  tag: { alignSelf: 'flex-start', height: 21, paddingHorizontal: 8, borderRadius: 999, justifyContent: 'center' },
  field: { height: 50, borderRadius: R.ctl, backgroundColor: C.surface2, borderWidth: 1.5, borderColor: 'transparent', paddingHorizontal: 12.5, fontSize: 15.5, color: C.ink },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  av: { backgroundColor: C.brandTint, alignItems: 'center', justifyContent: 'center' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: C.bg },
});
