import { Redirect } from 'expo-router';
import { homeFor, useSession } from '../session';
import { Loading } from '../ui';

export default function Index() {
  const { user } = useSession();
  return user === undefined ? <Loading /> : <Redirect href={homeFor(user)} />;
}
