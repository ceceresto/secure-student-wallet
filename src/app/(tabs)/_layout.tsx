import { Ionicons } from '@expo/vector-icons';
import { Tabs, usePathname } from 'expo-router';
import { useEffect, useState } from 'react';
import type { ColorValue } from 'react-native';

import { getProfile } from '@/business/profileStorage';
import { UserHeader } from '@/components/user-header';
import { useAppColors } from '@/hooks/use-app-colors';

type IconName = keyof typeof Ionicons.glyphMap;
const DEFAULT_NAME = 'Student';

// Shows the name saved on the Profile tab. It reloads whenever the user
// switches tabs, so a newly saved name appears on the next tab change.
function TabHeader({ title }: { title?: string }) {
  const pathname = usePathname();
  const [name, setName] = useState(DEFAULT_NAME);

  useEffect(() => {
    getProfile()
      .then((profile) => setName(profile?.name || DEFAULT_NAME))
      .catch(() => setName(DEFAULT_NAME));
  }, [pathname]);

  return <UserHeader name={name} subtitle={title} withSafeArea />;
}

function tabIcon(on: IconName, off: IconName) {
  return ({ focused, color }: { focused: boolean; color: ColorValue }) => (
    <Ionicons name={focused ? on : off} size={22} color={color} />
  );
}

export default function TabsLayout() {
  const c = useAppColors();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: c.accent,
        tabBarInactiveTintColor: c.muted,
        tabBarLabelStyle: { fontSize: 11, fontWeight: '700' },
        tabBarStyle: {
          position: 'absolute',
          marginHorizontal: 16,
          bottom: 14,
          borderRadius: 22,
          borderTopWidth: 0,
          borderWidth: 1,
          borderColor: c.border,
          backgroundColor: c.tabBar,
          paddingTop: 6,
          elevation: 10,
          shadowColor: '#000000',
          shadowOpacity: c.dark ? 0.4 : 0.08,
          shadowRadius: 16,
          shadowOffset: { width: 0, height: 6 },
        },
        sceneStyle: { backgroundColor: c.screen, paddingBottom: 96 },
        header: ({ options }) => <TabHeader title={options.title} />,
      }}>
      <Tabs.Screen
        name="dashboard"
        options={{ title: 'Dashboard', tabBarIcon: tabIcon('home', 'home-outline') }}
      />
      <Tabs.Screen
        name="profile"
        options={{ title: 'Profile', tabBarIcon: tabIcon('person', 'person-outline') }}
      />
      <Tabs.Screen
        name="preferences"
        options={{ title: 'Preferences', tabBarIcon: tabIcon('settings', 'settings-outline') }}
      />
      <Tabs.Screen
        name="scan"
        options={{ title: 'Scan', tabBarIcon: tabIcon('scan', 'scan-outline') }}
      />
    </Tabs>
  );
}