import { useCallback } from 'react';
import { BackHandler, Platform } from 'react-native';
import { useFocusEffect } from 'expo-router';
import BottomSheet, { BottomSheetScrollView } from '@gorhom/bottom-sheet';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import SpotDetails from './SpotDetails';
import { C, R, shadow } from './theme';

// The part of the screen the sheet covers when it first opens; the map keeps the spot and you above it.
export const SHEET = 0.46;

// A spot over the map it is on. Drag it up for everything, down (or tap the map) to go back to exploring.
export default function SpotSheet({ ref, spot, where, onClose }) {
  const insets = useSafeAreaInsets();
  useFocusEffect(useCallback(() => {
    if (Platform.OS !== 'android') return undefined;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => { ref.current?.close(); return true; });
    return () => sub.remove();
  }, [ref]));

  return (
    <BottomSheet ref={ref} snapPoints={[`${SHEET * 100}%`, '90%']} enableDynamicSizing={false} enablePanDownToClose onClose={onClose}
      style={{ maxWidth: 560, width: '100%', marginHorizontal: 'auto' }}
      backgroundStyle={{ backgroundColor: C.surface, borderRadius: R.sheet, ...shadow }}
      handleIndicatorStyle={{ backgroundColor: C.line, width: 40 }}>
      <BottomSheetScrollView key={spot.place.id} contentContainerStyle={{ padding: 20, paddingTop: 6, paddingBottom: insets.bottom + 24, gap: 16 }}>
        <SpotDetails spot={spot} where={where} />
      </BottomSheetScrollView>
    </BottomSheet>
  );
}
