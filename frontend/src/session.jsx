import { createContext, useContext, useEffect, useState } from 'react';
import { api } from './api';

const Session = createContext(null);

// user: undefined while checking, null when signed out, the user object when signed in.
export function SessionProvider({ children }) {
  const [user, setUser] = useState();
  useEffect(() => {
    api('/auth/me').then(({ user }) => setUser(user), () => setUser(null));
  }, []);
  const signOut = () => api('/auth/signout', {}).catch(() => {}).finally(() => setUser(null));
  return <Session.Provider value={{ user, setUser, signOut }}>{children}</Session.Provider>;
}

export const useSession = () => useContext(Session);

// Where a person belongs right now: signed out, still onboarding, or on the map.
export const homeFor = (user) => (!user ? '/welcome' : !user.area ? '/onboarding/location' : '/map');
