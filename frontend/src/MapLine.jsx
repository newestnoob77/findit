import { useId } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut, LinearTransition } from 'react-native-reanimated';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { IconBtn, Press, SPRING, T } from './ui';
import { C } from './theme';

const glide = LinearTransition.springify().mass(SPRING.mass).damping(SPRING.damping).stiffness(SPRING.stiffness);

// An icon that sits on the fade with no box around it.
export const BareBtn = (p) => <IconBtn {...p} style={st.bare} />;

// The one control on the map: a sentence that says what is here. Parts with onPress can be tapped.
// parts: [{ id, text, after, color, onPress }]. A part that keeps its id glides to its new place when the sentence changes.
export default function MapLine({ parts, left, right, style }) {
  const fade = useId().replace(/\W/g, ''); // two screens can be mounted at once, and on web ids are shared by the page
  return (
    <View style={[st.wrap, style]} pointerEvents="box-none">
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <Svg width="100%" height="100%">
          <Defs>
            <LinearGradient id={fade} x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={C.bg} stopOpacity="1" />
              <Stop offset="0.6" stopColor={C.bg} stopOpacity="0.88" />
              <Stop offset="1" stopColor={C.bg} stopOpacity="0" />
            </LinearGradient>
          </Defs>
          <Rect width="100%" height="100%" fill={`url(#${fade})`} />
        </Svg>
      </View>
      {left}
      <View style={st.line} pointerEvents="box-none">
        {parts.map(({ id, text, after = '', color = C.brandInk, onPress }) => (
          <Animated.View key={id} layout={glide} entering={FadeIn.duration(220)} exiting={FadeOut.duration(120)} style={{ flexDirection: 'row', flexShrink: 1 }}>
            {onPress ? (
              <Press onPress={onPress} hitSlop={{ top: 8, bottom: 8 }} accessibilityRole="button" accessibilityLabel={text} style={[st.word, { borderColor: color }]}>
                <T w="bold" style={[st.t, { color }]}>{text}</T>
              </Press>
            ) : <T w="semibold" style={[st.t, { flexShrink: 1 }]}>{text}</T>}
            {after ? <T w="semibold" style={st.t}>{after}</T> : null}
          </Animated.View>
        ))}
      </View>
      {right}
    </View>
  );
}

const st = StyleSheet.create({
  wrap: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, paddingHorizontal: 20, paddingBottom: 48 },
  line: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', columnGap: 6, rowGap: 4, paddingTop: 7 },
  bare: { marginHorizontal: -10, backgroundColor: 'transparent', boxShadow: 'none', shadowOpacity: 0, elevation: 0 },
  word: { borderBottomWidth: 2 },
  t: { fontSize: 21, lineHeight: 28, letterSpacing: -0.4 },
});
