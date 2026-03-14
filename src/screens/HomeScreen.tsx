import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import {
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ModuleCard } from '../components/ModuleCard';
import { Colors, Spacing, Typography } from '../theme';
import { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

const MODULES = [
  {
    route: 'Biometric' as const,
    title: 'Biometric Auth',
    description: 'Fingerprint & Face ID authentication using device secure hardware',
    icon: '🔐',
    accentColor: Colors.primary,
    badge: 'iOS + Android',
  },
  {
    route: 'Camera' as const,
    title: 'Camera',
    description: 'High-performance photo & video capture with react-native-vision-camera',
    icon: '📷',
    accentColor: Colors.accentBlue,
    badge: 'VisionCamera v4',
  },
  {
    route: 'Audio' as const,
    title: 'Audio Recorder',
    description: 'Record, playback and manage audio files with waveform visualization',
    icon: '🎙️',
    accentColor: Colors.accentGreen,
    badge: 'Recorder + Player',
  },
  {
    route: 'Permissions' as const,
    title: 'Permissions Manager',
    description: 'Check and request all runtime permissions in one place',
    icon: '🛡️',
    accentColor: Colors.accentOrange,
    badge: 'Runtime Perms',
  },
];

export const HomeScreen: React.FC<Props> = ({ navigation }) => {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.background} />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + Spacing.lg, paddingBottom: insets.bottom + Spacing.xl },
        ]}
        showsVerticalScrollIndicator={false}>

        {/* Header */}
        <View style={styles.header}>
          <View style={styles.appIconWrapper}>
            <Text style={styles.appIcon}>⚡</Text>
          </View>
          <Text style={styles.appName}>Native Explorer</Text>
          <Text style={styles.subtitle}>
            A hands-on playground for React Native's most powerful native modules
          </Text>
        </View>

        {/* Section label */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionLabel}>MODULES</Text>
          <View style={styles.sectionLine} />
        </View>

        {/* Module cards */}
        {MODULES.map(mod => (
          <ModuleCard
            key={mod.route}
            title={mod.title}
            description={mod.description}
            icon={mod.icon}
            accentColor={mod.accentColor}
            badge={mod.badge}
            onPress={() => navigation.navigate(mod.route)}
          />
        ))}

        {/* Info footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Tap any module to explore its native capabilities.{'\n'}All modules use production-ready libraries.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: Spacing.lg,
  },
  header: {
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  appIconWrapper: {
    width: 72,
    height: 72,
    borderRadius: 20,
    backgroundColor: Colors.primary + '22',
    borderWidth: 1.5,
    borderColor: Colors.primary + '55',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  appIcon: {
    fontSize: 36,
  },
  appName: {
    ...Typography.h1,
    color: Colors.text,
    marginBottom: Spacing.sm,
  },
  subtitle: {
    ...Typography.body,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: Spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
    gap: Spacing.sm,
  },
  sectionLabel: {
    ...Typography.caption,
    color: Colors.textMuted,
    letterSpacing: 1.5,
  },
  sectionLine: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.border,
  },
  footer: {
    marginTop: Spacing.md,
    padding: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  footerText: {
    ...Typography.bodySmall,
    color: Colors.textMuted,
    textAlign: 'center',
    lineHeight: 20,
  },
});
