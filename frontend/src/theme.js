// The Clear mood from the brand book. Other moods will be sibling objects with the same keys.
export const C = {
  bg: '#FFFFFF',
  panel: '#F1F2F4',
  surface: '#FFFFFF',
  surface2: '#F1F2F4',
  ink: '#1A1D23',
  muted: '#5E6570',
  line: '#DADDE3',
  hair: '#E3E5E9',
  brand: '#5B3CFF',
  brandInk: '#4329E0',
  brandTint: '#ECE8FF',
  youHalo: 'rgba(91,60,255,0.16)',
  cta: '#5B3CFF',
  onCta: '#FFFFFF',
  solid: '#1A1D23',
  onSolid: '#FFFFFF',
  offer: '#C2410C',
  offerText: '#B93E0B',
  offerTint: '#FFF1E8',
  heroRing: '#FFB58A',
  live: '#BE185D',
  new: '#5B3CFF',
  newText: '#4329E0',
  sight: '#0C6B63',
  online: '#16A34A',
  danger: '#B42318',
};

// What each piece of news looks like. Text on these fills is white in Clear.
export const SIGNAL = {
  offer: { bg: C.offer, text: C.offerText },
  live: { bg: C.live, text: C.live },
  new: { bg: C.new, text: C.newText },
  sight: { bg: C.sight, text: C.sight },
  free: { bg: C.panel, text: C.ink, on: C.ink },
};

export const R = { card: 18, ctl: 14, btn: 14, chip: 999, sheet: 28 };

export const F = {
  regular: 'InstrumentSans_400Regular',
  medium: 'InstrumentSans_500Medium',
  semibold: 'InstrumentSans_600SemiBold',
  bold: 'InstrumentSans_700Bold',
};

export const shadow = {
  shadowColor: '#1A1D23',
  shadowOpacity: 0.12,
  shadowRadius: 14,
  shadowOffset: { width: 0, height: 6 },
  elevation: 4,
};
export const shadowSm = { ...shadow, shadowOpacity: 0.1, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 2 };
