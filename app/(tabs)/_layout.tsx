import { Platform, View } from 'react-native';
import { Tabs, Slot, useRouter, useSegments } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useProject } from '../../lib/project';
import { colors } from '../../constants/theme';
import {
  SideNav,
  MenuButton,
  useSidebarState,
  type NavItem,
} from '../../components/SideNav';

/**
 * Configure your nav items here. Add new tabs by adding entries to this array.
 * Each entry maps to a file in app/(tabs)/<name>.tsx
 */
const NAV_ITEMS: NavItem[] = [
  {
    name: 'index',
    label: 'Home',
    icon: 'home-outline',
    activeIcon: 'home',
  },
  // Add more items as you add screens:
  // { name: 'explore', label: 'Explore', icon: 'compass-outline', activeIcon: 'compass' },
  // { name: 'profile', label: 'Profile', icon: 'person-outline', activeIcon: 'person' },
];

export default function TabLayout() {
  const { name, accentColor } = useProject();

  // Web: use SideNav + Slot
  if (Platform.OS === 'web') {
    return <WebLayout brandName={name} accentColor={accentColor} />;
  }

  // Native: use bottom tabs
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.bg,
          borderTopColor: colors.borderSubtle,
          borderTopWidth: 0.5,
          elevation: 0,
          height: 56,
          paddingBottom: 4,
        },
        tabBarActiveTintColor: accentColor,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '500',
          letterSpacing: 0.2,
        },
      }}
    >
      {NAV_ITEMS.map((item) => (
        <Tabs.Screen
          key={item.name}
          name={item.name}
          options={{
            title: item.label,
            tabBarIcon: ({ color, size, focused }) => (
              <Ionicons
                name={focused ? item.activeIcon : item.icon}
                size={size}
                color={color}
              />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}

/**
 * Web-only layout: SideNav sidebar + content area.
 * The sidebar handles its own responsive behavior (overlay vs inline).
 */
function WebLayout({
  brandName,
  accentColor,
}: {
  brandName: string;
  accentColor: string;
}) {
  const sidebar = useSidebarState();
  const router = useRouter();
  const segments = useSegments();

  // Determine which route is active
  const activeRoute = segments[segments.length - 1] || 'index';

  const handleNavigate = (name: string) => {
    const path = name === 'index' ? '/(tabs)/' : `/(tabs)/${name}`;
    router.push(path as any);
  };

  return (
    <View style={{ flex: 1, flexDirection: 'row', backgroundColor: colors.bg }}>
      <SideNav
        items={NAV_ITEMS}
        activeRoute={activeRoute}
        onNavigate={handleNavigate}
        brandName={brandName}
        accentColor={accentColor}
        {...sidebar}
      />

      <View style={{ flex: 1, position: 'relative' as any }}>
        <MenuButton toggle={sidebar.toggle} accentColor={accentColor} />
        <Slot />
      </View>
    </View>
  );
}
