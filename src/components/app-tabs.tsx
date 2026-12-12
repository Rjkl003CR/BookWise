import Feather from '@expo/vector-icons/Feather';
import { usePathname } from 'expo-router';
import { TabList, TabSlot, TabTrigger, Tabs } from 'expo-router/ui';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MaxContentWidth, Radii, Shadows, Spacing } from '@/constants/theme';
import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';

const tabItems = [
  { name: 'home', href: '/(protected)/(tabs)', icon: 'home', label: 'Home' },
  { name: 'explore', href: '/explore', icon: 'search', label: 'Explore' },
  { name: 'library', href: '/library', icon: 'bookmark', label: 'My Library' },
  { name: 'profile', href: '/profile', icon: 'user', label: 'Profile' },
] as const;

export default function AppTabs() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <Tabs style={styles.tabs}>
      <TabSlot style={styles.slot} />
      <TabList
        style={[
          styles.tabList,
          {
            paddingBottom: Math.max(insets.bottom, Spacing.two),
            backgroundColor: theme.backgroundElement,
            borderColor: theme.border,
          },
        ]}>
        <View
          style={[
            styles.tabBar,
            { backgroundColor: theme.backgroundElement, shadowColor: theme.text },
          ]}>
          {tabItems.map((item) => (
            <TabTrigger
              key={item.name}
              name={item.name}
              href={item.href}
              accessibilityRole="tab"
              style={styles.trigger}>
              <TabContent
                icon={item.icon}
                label={item.label}
                route={item.name}
              />
            </TabTrigger>
          ))}
        </View>
      </TabList>
    </Tabs>
  );
}

function TabContent({
  icon,
  label,
  route,
}: {
  icon: (typeof tabItems)[number]['icon'];
  label: string;
  route: (typeof tabItems)[number]['name'];
}) {
  const theme = useTheme();
  const pathname = usePathname();
  const selected =
    route === 'home'
      ? pathname === '/' || pathname === '/(protected)/(tabs)'
      : pathname.endsWith(`/${route}`);

  return (
    <View
      style={[
        styles.tabContent,
        selected && { backgroundColor: theme.backgroundSelected },
      ]}>
      <Feather
        name={icon}
        size={20}
        color={selected ? theme.primary : theme.textSecondary}
      />
      <ThemedText
        type="caption"
        numberOfLines={1}
        style={{ color: selected ? theme.primary : theme.textSecondary }}>
        {label}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  tabs: {
    flex: 1,
  },
  slot: {
    flex: 1,
  },
  tabList: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: Spacing.two,
    paddingHorizontal: Spacing.two,
    alignItems: 'center',
  },
  tabBar: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    maxWidth: MaxContentWidth,
    borderRadius: Radii.panel,
    ...Shadows.floating,
  },
  trigger: {
    flex: 1,
    minWidth: 0,
    padding: 0,
  },
  tabContent: {
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    borderRadius: Radii.control,
  },
});
