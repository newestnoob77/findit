import { useState } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { api } from '../api';
import PickSpot from '../PickSpot';
import { useSession } from '../session';
import { useWhere } from '../location';
import { KINDS } from '../format';
import { Btn, Card, Chip, ErrorText, Field, H1, Icon, Label, Muted, Photo, Row, Screen, T, Toggle, TopBar } from '../ui';
import { C } from '../theme';

// Photos go up as 1080 px JPEGs: small enough to send over mobile data, sharp enough for a pin and a sheet.
async function pick(source) {
  const opts = { mediaTypes: ['images'], quality: 1, allowsEditing: true, aspect: [1, 1] };
  if (source === 'camera') {
    const { granted } = await ImagePicker.requestCameraPermissionsAsync();
    if (!granted) throw new Error('Allow the camera to take a photo, or pick one from your gallery');
  }
  const res = source === 'camera' ? await ImagePicker.launchCameraAsync(opts) : await ImagePicker.launchImageLibraryAsync(opts);
  if (res.canceled) return null;
  const image = await ImageManipulator.manipulate(res.assets[0].uri).resize({ width: 1080 }).renderAsync();
  const saved = await image.saveAsync({ format: SaveFormat.JPEG, compress: 0.72, base64: true });
  return { uri: saved.uri, base64: saved.base64 };
}

export default function AddFind() {
  const { user } = useSession();
  const { where } = useWhere({ watch: false });
  const [photo, setPhoto] = useState(null);
  const [name, setName] = useState('');
  const [kind, setKind] = useState('place');
  const [note, setNote] = useState('');
  const [price, setPrice] = useState('');
  const [spot, setSpot] = useState(null); // chosen on the map; null means where you are standing
  const [picking, setPicking] = useState(false);
  const [hide, setHide] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const hideExact = hide ?? kind === 'wildlife';
  // A photo just taken is from here. One from the gallery could be from anywhere, so its spot has to be chosen.
  const at = spot ?? (photo?.source === 'camera' ? where : null);

  async function choose(source) {
    setError('');
    try {
      const p = await pick(source);
      if (p) setPhoto({ ...p, source });
    } catch (err) {
      setError(err.message);
    }
  }

  async function post() {
    if (!name.trim()) return setError('Give the find a name');
    if (!at) return setError('Choose where it is on the map');
    setBusy(true);
    setError('');
    try {
      const r = await api('/places', { name, kind, note, price, lat: at.lat, lng: at.lng, hideExact, photo: photo.base64 });
      router.replace({ pathname: '/found', params: { id: r.place.id, n: r.firstFinds, ...(r.newTitle && { title: r.newTitle }) } });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  if (!photo) {
    return (
      <Screen>
        <TopBar title="Add a find" />
        <View style={{ flex: 1, justifyContent: 'center', gap: 14 }}>
          <View style={{ alignSelf: 'center', width: 120, height: 120, borderRadius: 60, backgroundColor: C.brandTint, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="camera" size={44} color={C.brandInk} width={1.6} />
          </View>
          <H1 style={{ textAlign: 'center' }}>Shoot the thing itself</H1>
          <Muted style={{ textAlign: 'center' }}>The dish, the jacket, the wall, the otter. The photo becomes its pin on everyone’s map.</Muted>
        </View>
        <ErrorText>{error}</ErrorText>
        <Btn title="Take a photo" icon="camera" onPress={() => choose('camera')} />
        <Btn title="Choose from gallery" icon="image" kind="quiet" onPress={() => choose('library')} />
      </Screen>
    );
  }

  if (picking) {
    return <PickSpot start={at ?? where ?? user.area} me={where} photo={photo.uri} onClose={() => setPicking(false)} onDone={(p) => { setSpot(p); setPicking(false); setError(''); }} />;
  }

  return (
    <Screen>
      <TopBar title="New find" />
      <View style={{ flexDirection: 'row', gap: 14, alignItems: 'flex-end' }}>
        <Photo src={photo.uri} style={{ width: 96, height: 96, borderRadius: 12, transform: [{ rotate: '-3deg' }] }} accessibilityLabel="Your photo" />
        <View style={{ flex: 1 }}>
          <Field label="Name" value={name} onChangeText={setName} placeholder="Kaloor street mural" maxLength={60} />
        </View>
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginHorizontal: -12 }}>
        {KINDS.map(([v, label]) => <Chip key={v} title={label} on={kind === v} onPress={() => setKind(v)} />)}
      </View>
      <Field label="What does it cost? (optional)" value={price} onChangeText={setPrice} placeholder="₹60, or Free" maxLength={20} />
      <Field label="What makes it worth the walk?" value={note} onChangeText={setNote} multiline maxLength={280}
        style={{ height: 88, paddingTop: 12, textAlignVertical: 'top' }} placeholder="Best in the morning light" />
      <Card style={{ paddingHorizontal: 14 }}>
        <Row onPress={() => setPicking(true)}>
          <Icon name="pin" />
          <View style={{ flex: 1 }}>
            <T w="semibold">{spot ? 'Pinned where you chose' : at ? 'Pinned where you are standing' : 'Where is it?'}</T>
            <Muted style={{ fontSize: 12.5 }}>{at ? 'Tap to move it' : 'Choose the spot on the map'}</Muted>
          </View>
          <Icon name="chev" color={C.muted} />
        </Row>
        <Row style={{ borderTopWidth: 1, borderTopColor: C.hair }}>
          <View style={{ flex: 1 }}>
            <T w="semibold">Hide the exact spot</T>
            <Muted style={{ fontSize: 12.5 }}>Others see the area, not the spot. On by default for wildlife</Muted>
          </View>
          <Toggle value={hideExact} onValueChange={setHide} label="Hide the exact spot" />
        </Row>
      </Card>
      <ErrorText>{error}</ErrorText>
      <Btn title="Post find" onPress={post} busy={busy} style={{ marginTop: 'auto' }} />
      <Label style={{ textAlign: 'center' }} onPress={() => { setPhoto(null); setSpot(null); }}>Use a different photo</Label>
    </Screen>
  );
}
