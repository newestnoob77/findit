import { useCallback, useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { api } from '../../api';
import { KINDS, count } from '../../format';
import { NAV_SPACE } from '../../NavBar';
import { Avatar, Btn, Card, Chip, H1, Icon, Label, Loading, Muted, Photo, Row, Screen, T, Tabs } from '../../ui';
import { C, R } from '../../theme';

const UNFOUND = { shop: 'a shop', food: 'food', learn: 'a place to learn', view: 'a view', place: 'a place', event: 'an event', wildlife: 'wildlife' };

// What you were first to find, what that says you know, and who else knows this city.
export default function Discoveries() {
  const [tab, setTab] = useState('yours');
  return (
    <Screen style={{ paddingBottom: NAV_SPACE + 20 }}>
      <H1>Discoveries</H1>
      <Tabs options={[['yours', 'Yours'], ['everyone', 'Leaderboard']]} value={tab} onChange={setTab} />
      {tab === 'yours' ? <Yours /> : <Leaderboard />}
    </Screen>
  );
}

function Yours() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  useFocusEffect(useCallback(() => { api('/me/finds').then((d) => { setData(d); setError(''); }, (err) => setError(err.message)); }, []));

  if (!data) return error ? <Muted>{error}</Muted> : <Loading />;
  const { knowledge, finds } = data;
  const [best] = knowledge;
  if (!best.count) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', gap: 14, paddingBottom: 40 }}>
        <H1 style={{ textAlign: 'center' }}>Be the first to mark it</H1>
        <Muted style={{ textAlign: 'center' }}>A cheap lunch, a free desk, a view nobody talks about. If it isn’t on the map yet, your name goes on it.</Muted>
        <Btn title="Add a find" icon="camera" onPress={() => router.push('/add')} style={{ alignSelf: 'center' }} />
      </View>
    );
  }

  const also = knowledge.filter((k) => k.count && k !== best);
  const rest = knowledge.filter((k) => !k.count).map((k) => UNFOUND[k.kind]);
  return (
    <>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16, padding: 20, borderRadius: R.card, backgroundColor: C.brandTint }}>
        <View style={{ flex: 1, gap: 4 }}>
          <T w="bold" style={{ fontSize: 26, letterSpacing: -0.6, color: C.brandInk }}>{best.title}</T>
          <T style={{ fontSize: 14, lineHeight: 20 }}>{`${count(best.count, 'first find')}. ${best.next ? `${best.next.more} more and you’re a ${best.next.title}.` : 'People here can ask you anything about it.'}`}</T>
        </View>
        <Photo src={finds.find((p) => p.kind === best.kind).photo}
          style={{ width: 84, height: 84, borderRadius: 12, borderWidth: 4, borderColor: '#FFFFFF', transform: [{ rotate: '4deg' }] }} />
      </View>
      {also.length > 0 && <Card style={{ paddingHorizontal: 14 }}>
        {also.map((k, i) => (
          <Row key={k.kind} style={i && { borderTopWidth: 1, borderTopColor: C.hair }}>
            <Icon name={kindOf(k.kind)[2]} size={22} color={C.brandInk} />
            <T w="semibold" style={{ flex: 1 }}>{k.title}</T>
            <Muted style={{ fontSize: 13 }}>{count(k.count, 'first find')}</Muted>
          </Row>
        ))}
      </Card>}
      {rest.length > 0 && <Muted style={{ fontSize: 13 }}>{`Still to discover: ${rest.join(', ')}.`}</Muted>}
      <Label style={{ marginTop: 6 }}>Your finds</Label>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        {finds.map((p) => (
          <Pressable key={p.id} onPress={() => router.push(`/place/${p.id}`)} style={{ width: '32%' }} accessibilityRole="button" accessibilityLabel={p.name}>
            <Photo src={p.photo} style={{ width: '100%', aspectRatio: 1, borderRadius: R.ctl - 4 }} />
          </Pressable>
        ))}
      </View>
    </>
  );
}

// Ranked by first finds. Never by money or time in the app.
function Leaderboard() {
  const [period, setPeriod] = useState('week');
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    let open = true;
    setData(null);
    api(`/ranking?period=${period}`).then((d) => { if (open) { setData(d); setError(''); } }, (err) => open && setError(err.message));
    return () => { open = false; };
  }, [period]);

  const me = data?.me;
  const ahead = me?.rank > 1 ? data.rows[me.rank - 2] : null;
  const toPass = ahead ? ahead.firstFinds - me.firstFinds + 1 : 0;
  return (
    <>
      <View style={{ flexDirection: 'row', gap: 4 }}>
        {[['week', 'This week'], ['month', 'This month'], ['all', 'All time']].map(([v, label]) => <Chip key={v} title={label} on={v === period} onPress={() => setPeriod(v)} />)}
      </View>
      {!data ? (error ? <Muted>{error}</Muted> : <Loading />) : (
        <>
          <Card style={{ paddingHorizontal: 14 }}>
            {data.rows.map((r, i) => (
              <Row key={r.id} style={i && { borderTopWidth: 1, borderTopColor: C.hair }}>
                <T w="bold" style={{ width: 22, color: r.me ? C.brandInk : C.muted }}>{r.rank}</T>
                <Avatar name={r.name} size={36} me={r.me} />
                <View style={{ flex: 1, gap: 1 }}>
                  <T w="semibold" numberOfLines={1}>{r.me ? 'You' : r.name}</T>
                  <Muted style={{ fontSize: 13 }}>{r.title ?? 'Nothing found yet'}</Muted>
                </View>
                <Muted style={{ fontSize: 13 }}>{count(r.firstFinds, 'first find')}</Muted>
              </Row>
            ))}
          </Card>
          <Muted style={{ fontSize: 13 }}>
            {ahead ? `${count(toPass, 'more first find')} to pass ${ahead.name}.` : me?.firstFinds ? 'You have found the most here.' : 'Add a find to join the board.'}
          </Muted>
        </>
      )}
    </>
  );
}

const kindOf = (kind) => KINDS.find(([v]) => v === kind);
