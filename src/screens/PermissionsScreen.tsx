import React, { useCallback, useEffect, useState } from 'react';
import {
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  check,
  openSettings,
  Permission,
  PERMISSIONS,
  request,
  RESULTS,
  PermissionStatus,
} from 'react-native-permissions';
import { Colors, Radii, Shadows, Spacing, Typography } from '../theme';

interface PermItem {
  key: string;
  label: string;
  icon: string;
  description: string;
  permission: Permission;
}

const IOS_PERMISSIONS: PermItem[] = [
  {
    key: 'camera',
    label: 'Camera',
    icon: '📷',
    description: 'Capture photos and video',
    permission: PERMISSIONS.IOS.CAMERA,
  },
  {
    key: 'microphone',
    label: 'Microphone',
    icon: '🎤',
    description: 'Record audio',
    permission: PERMISSIONS.IOS.MICROPHONE,
  },
  {
    key: 'faceId',
    label: 'Face ID',
    icon: '👤',
    description: 'Authenticate with Face ID',
    permission: PERMISSIONS.IOS.FACE_ID,
  },
  {
    key: 'photoLibrary',
    label: 'Photo Library',
    icon: '🖼️',
    description: 'Access saved photos',
    permission: PERMISSIONS.IOS.PHOTO_LIBRARY,
  },
  {
    key: 'location',
    label: 'Location',
    icon: '📍',
    description: 'Access device location',
    permission: PERMISSIONS.IOS.LOCATION_WHEN_IN_USE,
  },
  {
    key: 'speechRecognition',
    label: 'Speech Recognition',
    icon: '🗣️',
    description: 'Transcribe speech to text',
    permission: PERMISSIONS.IOS.SPEECH_RECOGNITION,
  },
];

const ANDROID_PERMISSIONS: PermItem[] = [
  {
    key: 'camera',
    label: 'Camera',
    icon: '📷',
    description: 'Capture photos and video',
    permission: PERMISSIONS.ANDROID.CAMERA,
  },
  {
    key: 'microphone',
    label: 'Microphone',
    icon: '🎤',
    description: 'Record audio',
    permission: PERMISSIONS.ANDROID.RECORD_AUDIO,
  },
  {
    key: 'activityRecognition',
    label: 'Activity Recognition',
    icon: '🏃',
    description: 'Detect physical activity',
    permission: PERMISSIONS.ANDROID.ACTIVITY_RECOGNITION,
  },
  {
    key: 'readMedia',
    label: 'Read Media',
    icon: '🖼️',
    description: 'Access media files (Android 13+)',
    permission: PERMISSIONS.ANDROID.READ_MEDIA_IMAGES,
  },
  {
    key: 'location',
    label: 'Location',
    icon: '📍',
    description: 'Access device location',
    permission: PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION,
  },
  {
    key: 'bluetooth',
    label: 'Bluetooth',
    icon: '📶',
    description: 'Connect to BT devices',
    permission: PERMISSIONS.ANDROID.BLUETOOTH_CONNECT,
  },
];

const PLATFORM_PERMISSIONS = Platform.OS === 'ios' ? IOS_PERMISSIONS : ANDROID_PERMISSIONS;

const STATUS_STYLE: Record<PermissionStatus, { color: string; label: string; emoji: string }> = {
  granted: { color: Colors.success, label: 'Granted', emoji: '✅' },
  denied: { color: Colors.error, label: 'Denied', emoji: '❌' },
  blocked: { color: Colors.error, label: 'Blocked', emoji: '🚫' },
  unavailable: { color: Colors.textMuted, label: 'Unavailable', emoji: '⚫' },
  limited: { color: Colors.accentOrange, label: 'Limited', emoji: '⚠️' },
};

export const PermissionsScreen: React.FC = () => {
  const [statuses, setStatuses] = useState<Record<string, PermissionStatus>>({});
  const [refreshing, setRefreshing] = useState(false);

  const checkAll = useCallback(async () => {
    const results: Record<string, PermissionStatus> = {};
    await Promise.all(
      PLATFORM_PERMISSIONS.map(async p => {
        results[p.key] = await check(p.permission);
      }),
    );
    setStatuses(results);
  }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await checkAll();
    setRefreshing(false);
  }, [checkAll]);

  useEffect(() => { checkAll(); }, [checkAll]);

  const requestOne = async (item: PermItem) => {
    const status = statuses[item.key];
    if (status === 'blocked') {
      openSettings();
      return;
    }
    const result = await request(item.permission);
    setStatuses(prev => ({ ...prev, [item.key]: result }));
  };

  const grantedCount = Object.values(statuses).filter(s => s === 'granted').length;
  const totalCount = PLATFORM_PERMISSIONS.length;

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={Colors.primary}
        />
      }
      showsVerticalScrollIndicator={false}>

      {/* Summary card */}
      <View style={[styles.summaryCard, Shadows.card]}>
        <Text style={styles.summaryTitle}>Permission Status</Text>
        <View style={styles.summaryRow}>
          <View style={styles.summaryCircle}>
            <Text style={styles.summaryFraction}>{grantedCount}/{totalCount}</Text>
            <Text style={styles.summaryLabel}>Granted</Text>
          </View>
          <View style={styles.summaryStats}>
            {(['granted', 'denied', 'blocked', 'unavailable'] as PermissionStatus[]).map(s => {
              const count = Object.values(statuses).filter(v => v === s).length;
              const config = STATUS_STYLE[s];
              return (
                <View key={s} style={styles.statRow}>
                  <Text style={styles.statEmoji}>{config.emoji}</Text>
                  <Text style={[styles.statLabel, { color: config.color }]}>{config.label}</Text>
                  <Text style={styles.statCount}>{count}</Text>
                </View>
              );
            })}
          </View>
        </View>
        <Text style={styles.pullHint}>Pull to refresh</Text>
      </View>

      {/* Permission list */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionLabel}>{Platform.OS.toUpperCase()} PERMISSIONS</Text>
        <View style={styles.sectionLine} />
      </View>

      {PLATFORM_PERMISSIONS.map(item => {
        const status = statuses[item.key];
        const config = status ? STATUS_STYLE[status] : null;
        const canRequest = status === 'denied' || status === 'blocked' || !status;

        return (
          <View key={item.key} style={[styles.permCard, Shadows.card]}>
            <View style={styles.permLeft}>
              <Text style={styles.permIcon}>{item.icon}</Text>
              <View style={styles.permInfo}>
                <Text style={styles.permLabel}>{item.label}</Text>
                <Text style={styles.permDesc}>{item.description}</Text>
              </View>
            </View>
            <View style={styles.permRight}>
              {config && (
                <View style={[styles.statusBadge, { backgroundColor: config.color + '22', borderColor: config.color + '55' }]}>
                  <Text style={[styles.statusBadgeText, { color: config.color }]}>
                    {config.label}
                  </Text>
                </View>
              )}
              {canRequest && (
                <TouchableOpacity
                  style={styles.requestBtn}
                  onPress={() => requestOne(item)}>
                  <Text style={styles.requestBtnText}>
                    {status === 'blocked' ? 'Settings' : 'Request'}
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        );
      })}

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          Platform: {Platform.OS} {Platform.Version}
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.lg, gap: Spacing.md },
  summaryCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  summaryTitle: { ...Typography.h4, color: Colors.textSecondary },
  summaryRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.lg },
  summaryCircle: {
    width: 84,
    height: 84,
    borderRadius: 42,
    borderWidth: 3,
    borderColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryFraction: { ...Typography.h3, color: Colors.text },
  summaryLabel: { ...Typography.caption, color: Colors.textMuted },
  summaryStats: { flex: 1, gap: 6 },
  statRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  statEmoji: { fontSize: 14 },
  statLabel: { ...Typography.bodySmall, flex: 1 },
  statCount: { ...Typography.h4, color: Colors.text },
  pullHint: { ...Typography.caption, color: Colors.textMuted, textAlign: 'center' },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  sectionLabel: { ...Typography.caption, color: Colors.textMuted, letterSpacing: 1.5 },
  sectionLine: { flex: 1, height: 1, backgroundColor: Colors.border },
  permCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  permLeft: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  permIcon: { fontSize: 28 },
  permInfo: { flex: 1, gap: 2 },
  permLabel: { ...Typography.h4, color: Colors.text },
  permDesc: { ...Typography.bodySmall, color: Colors.textSecondary },
  permRight: { alignItems: 'flex-end', gap: 6 },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radii.full,
    borderWidth: 1,
  },
  statusBadgeText: { ...Typography.caption, fontWeight: '700' },
  requestBtn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radii.full,
  },
  requestBtnText: { ...Typography.caption, color: Colors.white, fontWeight: '700' },
  footer: { alignItems: 'center', paddingVertical: Spacing.sm },
  footerText: { ...Typography.caption, color: Colors.textMuted },
});
