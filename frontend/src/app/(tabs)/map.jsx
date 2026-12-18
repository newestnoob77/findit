import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import { router, useFocusEffect, useLocalSearchParams, useNavigation } from 'expo-router';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MapView from '../../map/MapView';
import MapLine, { BareBtn } from '../../MapLine';
import { NAV_SPACE } from '../../NavBar';
import { useSpot } from '../../SpotDetails';
import SpotSheet, { SHEET } from '../../SpotSheet';
import { api, photoUrl, query } from '../../api';
import { useSession } from '../../session';
import { askForLocation, useWhere } from '../../location';
import { count, distM, newsLine } from '../../format';
import { Icon, IconBtn, T } from '../../ui';
import { C, shadowSm } from '../../theme';

const RELOAD_M = 600;
const NEAR_M = 1500; // closer than this the sentence says "near you"
const AWAY_M = 400; // further than this the button that brings you back appears

// The news people look for, and which pins carry it.
const NEWS = {
  offer: { word: 'offer', color: C.offerText, has: (p) => p.signal === 'offer' },
  new: { word: 'new thing', color: C.brandInk, has: (p) => p.signal === 'new' || p.signal === 'sight' },
};

export default function MapHome() {
  const { user } = useSession();
  const insets = useSafeAreaInsets();
  const { where, status, retry } = useWhere();
  const { mode = 'global' } = useLocalSearchParams(); // the tab bar picks My map or Global
  const global = mode === 'global';
  const navigation = useNavigation();
  const screen = useWindowDimensions();
  const [places, setPlaces] = useState(null);
  const [finds, setFinds] = useState(null);
  const [tonight, setTonight] = useState(0);
  const [only, setOnly] = useState(null); // the one kind of news on the map, or everything
  const [open, setOpen] = useState(null); // the pin whose sheet is up
  const [view, setView] = useState(null);
  const [cam, setCam] = useState(null);
  const [fly, setFly] = useState(null);
  const [fit, setFit] = useState(null);
  const queried = useRef(null);
  const sheet = useRef(null);
  const spot = useSpot(open?.id, where, open);
  const area = user?.area;

  // Start on where you are, or on your area if location is off. Set once; after that the map is yours to move.
  useEffect(() => {
    if (view) return;
    if (where) setView({ lat: where.lat, lng: where.lng, zoom: 15 });
    else if (status === 'denied' && area) setView({ lat: area.lat, lng: area.lng, zoom: 14.5 });
  }, [where, status, area, view]);

  const loadPlaces = useCallback(async (c) => {
    queried.current = c;
    try { setPlaces((await api(`/places?${query({ lat: c.lat, lng: c.lng, km: 3 })}`)).places); } catch { /* keep the last pins */ }
  }, []);

  // Fresh pins each time the map comes back into view, for example after adding a find.
  useFocusEffect(useCallback(() => {
    if (!view) return;
    loadPlaces(queried.current ?? view);
    api('/me/finds').then((r) => setFinds(r.finds), () => {});
    api('/events?range=tonight').then((r) => setTonight(r.events.length), () => {});
  }, [view, loadPlaces]));

  const here = where ?? view;
  const at = cam ?? view;
  const list = useMemo(() => {
    if (!only || !here) return [];
    return (places ?? []).filter(NEWS[only].has).sort((a, b) => distM(a, here) - distM(b, here));
  }, [places, only, here]);

  const onMove = (c) => {
    setCam(c);
    if (!only && distM(c, queried.current ?? c) > RELOAD_M) loadPlaces(c); // while you look at one kind, its count holds still
  };

  // The map glides to fit these points between what is above and below it.
  const frame = (points, bottom) => setFit({ points, maxZoom: 16.5, ms: 700, n: Date.now(),
    padding: { top: insets.top + 110, bottom: insets.bottom + bottom, left: 60, right: 60 } });
  const frameAll = (spots) => frame([...spots, ...(where ? [where] : spots)].map((p) => [p.lng, p.lat]), NAV_SPACE + 30);
  const overSheet = screen.height * SHEET + 64;

  const openSpot = (p) => {
    const from = where ?? p;
    setOpen(p);
    sheet.current?.snapToIndex(0);
    frame([[p.lng, p.lat], [from.lng, from.lat]], overSheet);
  };
  const walkRoute = spot.routes.walk;
  useEffect(() => { if (walkRoute) frame(walkRoute.coords, overSheet); }, [walkRoute]); // the real way there can swing wide of both points
  const closed = () => { setOpen(null); setFit(null); };
  useEffect(() => { navigation.setOptions({ tabBarStyle: { display: open ? 'none' : 'flex' } }); }, [navigation, open]);
  useEffect(() => { sheet.current?.close(); setOnly(null); }, [mode]);

  const choose = (kind) => { setOnly(kind); frameAll(places.filter(NEWS[kind].has)); };
  const everything = () => {
    sheet.current?.close();
    setOnly(null);
    if (cam && distM(cam, queried.current) > RELOAD_M) loadPlaces(cam);
  };
  const step = list.findIndex((p) => p.id === open?.id);
  const next = () => openSpot(list[(step + 1) % list.length]);

  // What the line at the top says, and what happens when you tap each part of it.
  const near = where && at && distM(at, where) < NEAR_M ? 'near you' : 'around here';
  const taps = {
    offer: { color: NEWS.offer.color, onPress: () => choose('offer') },
    new: { color: NEWS.new.color, onPress: () => choose('new') },
    events: { color: C.live, onPress: () => router.push('/events') },
    add: { onPress: () => router.push('/add') },
    mine: { onPress: () => frameAll(finds) },
  };
  const line = () => {
    if (!global) {
      if (!finds) return [];
      return finds.length ? [{ id: 'mine', text: count(finds.length, 'place') }, { id: 'you', text: 'you found first' }]
        : [{ id: 'none', text: 'You haven’t found a place yet.' }, { id: 'add', text: 'Add a find' }];
    }
    if (!places) return [];
    if (!only) return newsLine({ offers: places.filter(NEWS.offer.has).length, fresh: places.filter(NEWS.new.has).length, events: tonight, near });
    const all = count(list.length, NEWS[only].word);
    return step < 0 ? [{ id: only, text: all }, { id: 'near', text: near }] : [{ id: only, text: `${step + 1} of ${all}` }];
  };
  const parts = line().map((p) => (only ? p : { ...p, ...taps[p.id] }));

  const pins = global
    ? (only ? list : places ?? []).map((p) => ({ id: p.id, lat: p.lat, lng: p.lng, photo: photoUrl(p.photo), badge: p.badge, signal: p.signal }))
    : (finds ?? []).map((p) => ({ id: p.id, lat: p.lat, lng: p.lng, photo: photoUrl(p.photo), mine: true }));

  return (
    <View style={{ flex: 1, backgroundColor: C.panel }}>
      {view ? (
        <MapView
          view={view}
          fly={fly}
          pins={pins}
          foot={insets.bottom + NAV_SPACE - 8 + (status === 'denied' ? 48 : 0)}
          focus={open?.id}
          fit={fit}
          route={spot.route?.coords}
          me={where}
          onPinPress={(id) => { const p = [...(places ?? []), ...(finds ?? [])].find((x) => x.id === id); if (p) openSpot(p); }}
          onTap={() => sheet.current?.close()}
          onMove={onMove}
        />
      ) : <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><T style={{ color: C.muted }}>Finding you…</T></View>}

      {(!open || only) && (
        <Animated.View entering={FadeIn.duration(200)} exiting={FadeOut.duration(150)} style={st.top} pointerEvents="box-none">
          <MapLine parts={parts} style={{ paddingTop: insets.top + 12 }}
            left={only && <BareBtn name="close" label="Show everything" onPress={everything} />}
            right={only
              ? list.length > 1 && <IconBtn name="chev" label={`Next ${NEWS[only].word}`} onPress={next} />
              : global && <BareBtn name="search" label="Search" onPress={() => router.push('/search')} />} />
        </Animated.View>
      )}

      {!open && (
        <View style={[st.bottom, { bottom: insets.bottom + NAV_SPACE }]} pointerEvents="box-none">
          {status === 'denied' && (
            <Pressable style={st.toast} onPress={async () => { if (await askForLocation()) retry(); }} accessibilityRole="button">
              <Icon name="locate" size={16} color={C.brand} />
              <T w="medium" style={{ fontSize: 13 }}>Turn on location to see what’s near you</T>
            </Pressable>
          )}
          {where && cam && distM(cam, where) > AWAY_M && (
            <Animated.View entering={FadeIn.duration(200)} exiting={FadeOut.duration(150)} style={{ marginLeft: 'auto' }}>
              <IconBtn name="locate" label="Back to where I am" onPress={() => setFly({ lat: where.lat, lng: where.lng, zoom: 16, n: Date.now() })} />
            </Animated.View>
          )}
        </View>
      )}
      {open && <SpotSheet ref={sheet} spot={spot} where={where} onClose={closed} />}
    </View>
  );
}

const st = StyleSheet.create({
  top: { position: 'absolute', top: 0, left: 0, right: 0 },
  bottom: { position: 'absolute', left: 16, right: 16, flexDirection: 'row', alignItems: 'center', gap: 10 },
  toast: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: C.surface, borderRadius: 999, paddingVertical: 10, paddingHorizontal: 14, ...shadowSm },
});
