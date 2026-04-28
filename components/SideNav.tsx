/**
 * Sidebar navigation for web — hidden on native (use bottom tabs instead).
 *
 * Breakpoints:
 *   < 768px  — sidebar hidden, hamburger button top-left
 *   768-1024 — sidebar hidden, hamburger opens overlay with backdrop
 *   > 1024   — sidebar always visible, no hamburger
 *
 * Usage:
 *   import { SideNav, MenuButton, useSidebarState } from '../components/SideNav';
 *
 *   // In your tab layout:
 *   const sidebar = useSidebarState();
 *   <View style={{ flexDirection: 'row', flex: 1 }}>
 *     <SideNav items={NAV_ITEMS} activeRoute={segment} {...sidebar} />
 *     <View style={{ flex: 1 }}>
 *       <MenuButton {...sidebar} />
 *       <Slot />
 *     </View>
 *   </View>
 */
import * as React from 'react';
import {
  View,
  Pressable,
  Platform,
  Dimensions,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Text } from './Text';
import { colors, spacing, radius } from '../constants/theme';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface NavItem {
  name: string;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  activeIcon: keyof typeof Ionicons.glyphMap;
}

interface SidebarState {
  isOpen: boolean;
  open: () => void;
  close: () => void;
  toggle: () => void;
}

// ---------------------------------------------------------------------------
// Hook — manages open/close + window resize
// ---------------------------------------------------------------------------

export function useSidebarState(): SidebarState {
  const [isOpen, setIsOpen] = React.useState(false);

  // Close sidebar on resize past desktop breakpoint (it auto-shows)
  React.useEffect(() => {
    if (Platform.OS !== 'web') return;
    const handleResize = () => {
      if (window.innerWidth > 1024) setIsOpen(false);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return React.useMemo(
    () => ({
      isOpen,
      open: () => setIsOpen(true),
      close: () => setIsOpen(false),
      toggle: () => setIsOpen((v) => !v),
    }),
    [isOpen],
  );
}

// ---------------------------------------------------------------------------
// MenuButton — the hamburger, only renders when sidebar is off-screen
// ---------------------------------------------------------------------------

export function MenuButton({
  toggle,
  accentColor,
}: {
  toggle: () => void;
  accentColor?: string;
}) {
  if (Platform.OS !== 'web') return null;

  const [isDesktop, setIsDesktop] = React.useState(
    typeof window !== 'undefined' ? window.innerWidth > 1024 : false,
  );

  React.useEffect(() => {
    const handleResize = () => setIsDesktop(window.innerWidth > 1024);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Hide on desktop where sidebar is always visible
  if (isDesktop) return null;

  return (
    <Pressable
      onPress={toggle}
      style={({ pressed }) => ({
        position: 'absolute' as const,
        top: spacing.lg,
        left: spacing.lg,
        zIndex: 50,
        width: 40,
        height: 40,
        borderRadius: radius.md,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
        alignItems: 'center' as const,
        justifyContent: 'center' as const,
        opacity: pressed ? 0.7 : 1,
        cursor: 'pointer' as any,
      })}
    >
      <Ionicons name="menu" size={22} color={accentColor || colors.text} />
    </Pressable>
  );
}

// ---------------------------------------------------------------------------
// SideNav
// ---------------------------------------------------------------------------

const SIDEBAR_WIDTH = 260;

interface SideNavProps extends SidebarState {
  items: NavItem[];
  activeRoute: string;
  onNavigate: (name: string) => void;
  brandName?: string;
  accentColor?: string;
}

export function SideNav({
  items,
  activeRoute,
  onNavigate,
  brandName,
  accentColor,
  isOpen,
  close,
}: SideNavProps) {
  // Not rendered on native — use bottom tabs instead
  if (Platform.OS !== 'web') return null;

  const accent = accentColor || colors.accent;
  const [windowWidth, setWindowWidth] = React.useState(
    Dimensions.get('window').width,
  );

  React.useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const isDesktop = windowWidth > 1024;
  const showSidebar = isDesktop || isOpen;

  if (!showSidebar) return null;

  const sidebar = (
    <View
      style={{
        width: SIDEBAR_WIDTH,
        height: '100%' as any,
        backgroundColor: colors.surface,
        borderRightWidth: 1,
        borderRightColor: colors.borderSubtle,
        paddingTop: spacing['2xl'],
        paddingBottom: spacing.xl,
        paddingHorizontal: spacing.md,
      }}
    >
      {/* Brand header */}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingHorizontal: spacing.sm,
          marginBottom: spacing['3xl'],
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
          <View
            style={{
              width: 28,
              height: 28,
              borderRadius: radius.sm,
              backgroundColor: accent + '20',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text variant="bodyMedium" color={accent} style={{ fontSize: 14 }}>
              {(brandName || 'A').charAt(0).toUpperCase()}
            </Text>
          </View>
          <Text variant="bodyMedium" style={{ fontSize: 15 }}>
            {brandName || 'App'}
          </Text>
        </View>

        {/* Close button — only on overlay (tablet/mobile) */}
        {!isDesktop ? (
          <Pressable
            onPress={close}
            style={({ pressed }) => ({
              width: 32,
              height: 32,
              borderRadius: radius.sm,
              alignItems: 'center' as const,
              justifyContent: 'center' as const,
              opacity: pressed ? 0.6 : 1,
              cursor: 'pointer' as any,
            })}
          >
            <Ionicons name="close" size={20} color={colors.textMuted} />
          </Pressable>
        ) : null}
      </View>

      {/* Nav items */}
      <ScrollView
        style={{ flex: 1 }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ gap: spacing.xs }}
      >
        {items.map((item) => {
          const isActive = activeRoute === item.name || activeRoute === `(tabs)/${item.name}`;
          return (
            <Pressable
              key={item.name}
              onPress={() => {
                onNavigate(item.name);
                if (!isDesktop) close();
              }}
              style={({ pressed }) => ({
                flexDirection: 'row' as const,
                alignItems: 'center' as const,
                gap: spacing.md,
                paddingVertical: spacing.sm + 2,
                paddingHorizontal: spacing.md,
                borderRadius: radius.md,
                backgroundColor: isActive
                  ? accent + '12'
                  : pressed
                    ? colors.surfaceHover
                    : 'transparent',
                opacity: pressed ? 0.85 : 1,
                cursor: 'pointer' as any,
                transition: 'background-color 0.15s ease' as any,
              })}
            >
              <Ionicons
                name={isActive ? item.activeIcon : item.icon}
                size={20}
                color={isActive ? accent : colors.textMuted}
              />
              <Text
                variant="bodyMedium"
                color={isActive ? colors.text : colors.textSecondary}
                style={{ fontSize: 14 }}
              >
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );

  // Desktop: sidebar is inline, no overlay
  if (isDesktop) return sidebar;

  // Tablet/mobile overlay: backdrop + sidebar
  return (
    <View
      style={{
        position: 'absolute' as any,
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 100,
        flexDirection: 'row',
      }}
    >
      {sidebar}

      {/* Backdrop */}
      <Pressable
        onPress={close}
        style={{
          flex: 1,
          backgroundColor: colors.overlay,
          cursor: 'default' as any,
        }}
      />
    </View>
  );
}
