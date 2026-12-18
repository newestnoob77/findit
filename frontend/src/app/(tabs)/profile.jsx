import { useCallback, useState } from 'react';
import { View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { api } from '../../api';
import { useSession } from '../../session';
import { Avatar, Btn, Card, H1, Icon, Muted, Photo, Row, Screen, T } from '../../ui';
import { NAV_SPACE } from '../../NavBar';
import { C } from '../../theme';

export default function Profile() {
  const { user, signOut } = useSession();
  const [shop, setShop] = useState(null);
  useFocusEffect(useCallback(() => { api('/me/shop').then((r) => setShop(r.place), () => setShop(null)); }, []));

  if (!user) return null; // signing out
  const since = new Date(user.createdAt).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
  return (
    <Screen style={{ paddingBottom: NAV_SPACE + 20, gap: 24 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16, paddingTop: 8 }}>
        <Avatar name={user.fullName} size={68} me />
        <View style={{ flex: 1, gap: 2 }}>
          <H1 numberOfLines={1}>{user.fullName}</H1>
          <Muted>On findit since {since}</Muted>
        </View>
      </View>
      <Card style={{ paddingHorizontal: 14 }}>
        {shop && (
          <Row onPress={() => router.push('/shop')} style={{ borderBottomWidth: 1, borderBottomColor: C.hair }}>
            <Photo src={shop.photo} style={{ width: 40, height: 40, borderRadius: 10 }} />
            <View style={{ flex: 1 }}>
              <T w="semibold">{shop.name}</T>
              <Muted style={{ fontSize: 12.5 }}>Your shop on findit</Muted>
            </View>
            <Icon name="chev" color={C.muted} />
          </Row>
        )}
        <Row onPress={() => router.push('/onboarding/area')}>
          <Icon name="pin" />
          <View style={{ flex: 1 }}>
            <T w="semibold">{user.area?.name}</T>
            <Muted style={{ fontSize: 12.5 }}>Where your map opens when location is off</Muted>
          </View>
          <Icon name="chev" color={C.muted} />
        </Row>
      </Card>
      <View style={{ marginTop: 'auto', gap: 10 }}>
        <Muted style={{ textAlign: 'center' }}>Signed in as {user.email}</Muted>
        <Btn title="Sign out" kind="quiet" onPress={signOut} />
      </View>
    </Screen>
  );
}
