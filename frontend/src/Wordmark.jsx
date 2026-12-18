import { View } from 'react-native';
import { T } from './ui';
import { C } from './theme';

// "findit" with dotless i's: a hollow ring for what's still undiscovered, a filled brand dot for a find.
export default function Wordmark({ size = 48 }) {
  const dot = size * 0.17;
  const I = ({ found }) => (
    <View>
      <T w="bold" style={{ fontSize: size, lineHeight: size * 1.1, letterSpacing: -size * 0.04 }}>ı</T>
      <View style={{
        position: 'absolute', top: size * 0.1, left: '50%', marginLeft: -dot / 2 - size * 0.02,
        width: dot, height: dot, borderRadius: dot,
        ...(found ? { backgroundColor: C.brand } : { borderWidth: size * 0.04, borderColor: C.ink, backgroundColor: C.surface }),
      }} />
    </View>
  );
  const P = ({ children }) => <T w="bold" style={{ fontSize: size, lineHeight: size * 1.1, letterSpacing: -size * 0.04 }}>{children}</T>;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end' }} accessible accessibilityLabel="findit" accessibilityRole="header">
      <P>f</P><I /><P>nd</P><I found /><P>t</P>
    </View>
  );
}
