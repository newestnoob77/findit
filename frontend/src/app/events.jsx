import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { api, query } from '../api';
import { useSession } from '../session';
import { useWhere } from '../location';
import { day, distance, time } from '../format';
import { Card, H1, Muted, Photo, Row, Screen, T, Tabs, Tag, TopBar } from '../ui';
import { C } from '../theme';

const TITLES = { tonight: 'Tonight near you', week: 'This week', free: 'Free this week' };

export default function Events() {
  const { user } = useSession();
  const { where } = useWhere({ watch: false });
  const [range, setRange] = useState('tonight');
  const [events, setEvents] = useState(null);
  const at = where ?? user?.area;

  useEffect(() => {
    setEvents(null);
    api(`/events?${query({ range, lat: at?.lat, lng: at?.lng })}`).then((r) => setEvents(r.events), () => setEvents([]));
  }, [range, at?.lat, at?.lng]);

  return (
    <Screen>
      <TopBar />
      <View style={{ gap: 2 }}>
        <H1>{TITLES[range]}</H1>
        <Muted>{user?.area?.name}</Muted>
      </View>
      <Tabs options={[['tonight', 'Tonight'], ['week', 'This week'], ['free', 'Free']]} value={range} onChange={setRange} />
      {events?.length === 0 && <Muted>Nothing on yet. Shops and groups will post events here.</Muted>}
      {events?.length > 0 && (
        <Card style={{ paddingHorizontal: 14 }}>
          {events.map((e, i) => (
            <Row key={e.id} onPress={e.placeId ? () => router.push(`/place/${e.placeId}`) : undefined}
              style={[{ alignItems: 'flex-start' }, i && { borderTopWidth: 1, borderTopColor: C.hair }]}>
              <T w="bold" style={{ width: 52, fontSize: 13, color: e.live ? C.live : C.ink }}>
                {e.live ? 'Now' : range === 'tonight' ? time(e.startsAt) : `${day(e.startsAt)}\n${time(e.startsAt)}`}
              </T>
              <Photo src={e.photo} style={{ width: 44, height: 44, borderRadius: 10 }} />
              <View style={{ flex: 1, gap: 3 }}>
                <T w="semibold">{e.title}</T>
                <Muted style={{ fontSize: 12.5 }}>{e.where}{e.distance != null ? `, ${distance(e.distance)}` : ''}</Muted>
                {e.tag && <Tag signal={e.tagKind}>{e.tag}</Tag>}
              </View>
            </Row>
          ))}
        </Card>
      )}
    </Screen>
  );
}
