// Profil der App, wird auf dem Gerät gespeichert (bleibt nach dem Neustart erhalten).
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ReactNode, createContext, useContext, useEffect, useState } from 'react';

import { DEFAULT_PROFILE, Profile } from '../data';

const KEY = 'profile-v1';

type ProfileState = {
  profile: Profile;
  /** false, solange das gespeicherte Profil noch geladen wird */
  loaded: boolean;
  updateProfile: (changes: Partial<Profile>) => void;
};

const ProfileContext = createContext<ProfileState>({
  profile: DEFAULT_PROFILE,
  loaded: true,
  updateProfile: () => {},
});

export function ProfileProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<Profile>(DEFAULT_PROFILE);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((saved) => {
        if (!saved) return;
        const data = JSON.parse(saved);
        // Früher gab es nur einen Supermarkt („market“), jetzt eine Liste
        if (data.market && !data.markets) data.markets = [data.market];
        delete data.market;
        setProfile({ ...DEFAULT_PROFILE, ...data });
      })
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  const updateProfile = (changes: Partial<Profile>) =>
    setProfile((prev) => {
      const next = { ...prev, ...changes };
      AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });

  return <ProfileContext.Provider value={{ profile, loaded, updateProfile }}>{children}</ProfileContext.Provider>;
}

export function useProfile(): ProfileState {
  return useContext(ProfileContext);
}
