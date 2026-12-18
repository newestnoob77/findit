import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { api } from '../api';
import { until } from '../format';
import { Card, H1, Loading, Muted, Photo, Screen, T, Tabs, Tag, TopBar } from '../ui';
import { C } from '../theme';

// For shop owners: how many people looked at the shop on the map this week, the live offer and the shelf.
export default function Shop() {
  const [data, setData] = useState();
  const [error, setError] = useState('');
  const [tab, setTab] = useState('week');

  useEffect(() => { api('/me/shop').then(setData, (err) => setError(err.message)); }, []);

  if (error) return <Screen><TopBar /><H1>Your shop</H1><Muted>{error}</Muted></Screen>;
  if (!data) return <Loading />;
  const { place, views, products } = data;
  const total = views.reduce((n, v) => n + v.views, 0);
  const max = Math.max(1, ...views.map((v) => v.views));

  return (
    <Screen>
      <TopBar title={place.name} />
      <Tabs options={[['week', 'This week'], ['shelf', 'Your shelf']]} value={tab} onChange={setTab} />
      {tab === 'week' ? (
        <>
          <Card style={{ padding: 18, gap: 14 }}>
            <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
              <T w="bold" style={{ fontSize: 40, letterSpacing: -1 }}>{total.toLocaleString('en-IN')}</T>
              <Muted>people opened your shop on the map</Muted>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8, height: 110 }}>
              {views.map((v, i) => (
                <View key={v.day} style={{ flex: 1, alignItems: 'center', gap: 6 }}>
                  <View style={{ width: '100%', height: Math.max(4, (v.views / max) * 86), borderRadius: 6,
                    backgroundColor: i === views.length - 1 ? C.brand : C.brandTint }} />
                  <T style={{ fontSize: 11, color: C.muted }}>{new Date(v.day).toLocaleDateString('en-IN', { weekday: 'short' })}</T>
                </View>
              ))}
            </View>
          </Card>
          {place.offer ? (
            <Card style={{ padding: 14, flexDirection: 'row', gap: 12, alignItems: 'center' }}>
              <Photo src={place.photo} style={{ width: 48, height: 48, borderRadius: 10 }} />
              <View style={{ flex: 1 }}>
                <T w="bold" style={{ color: C.offerText }}>{place.offer.headline}</T>
                <Muted style={{ fontSize: 12.5 }}>Live on the map, {until(place.offer.endsAt).toLowerCase()}</Muted>
              </View>
            </Card>
          ) : <Muted>No offer running. Posting offers comes in the next round.</Muted>}
          <Muted style={{ fontSize: 12.5 }}>Walk-ins will count when explorers can check in at your door.</Muted>
        </>
      ) : (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
          {products.map((p) => (
            <Card key={p.id} style={{ width: '47%', overflow: 'hidden' }}>
              <Photo src={p.photo} style={{ width: '100%', aspectRatio: 1, opacity: p.soldOut ? 0.5 : 1 }} />
              <View style={{ padding: 10, gap: 3 }}>
                <T w="semibold" style={{ fontSize: 13.5 }} numberOfLines={1}>{p.name}</T>
                <Muted style={{ fontSize: 12.5 }}>{p.soldOut ? 'Sold out' : p.wasPrice ? `${p.price}, was ${p.wasPrice}` : p.price}</Muted>
                {p.wasPrice && !p.soldOut && <Tag signal="offer">Offer</Tag>}
              </View>
            </Card>
          ))}
        </View>
      )}
    </Screen>
  );
}
