import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Colors, Radii, Typography } from '../theme';

type Status = 'idle' | 'loading' | 'success' | 'error' | 'active';

interface StatusPillProps {
  status: Status;
  label?: string;
}

const STATUS_CONFIG: Record<Status, { color: string; dot: string; defaultLabel: string }> = {
  idle: { color: Colors.textMuted, dot: '○', defaultLabel: 'Ready' },
  loading: { color: Colors.accentOrange, dot: '◉', defaultLabel: 'Processing…' },
  success: { color: Colors.success, dot: '●', defaultLabel: 'Success' },
  error: { color: Colors.error, dot: '●', defaultLabel: 'Failed' },
  active: { color: Colors.accentBlue, dot: '●', defaultLabel: 'Active' },
};

export const StatusPill: React.FC<StatusPillProps> = ({ status, label }) => {
  const config = STATUS_CONFIG[status];
  return (
    <View style={[styles.pill, { borderColor: config.color + '55', backgroundColor: config.color + '18' }]}>
      <Text style={[styles.dot, { color: config.color }]}>{config.dot}</Text>
      <Text style={[styles.label, { color: config.color }]}>
        {label ?? config.defaultLabel}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: Radii.full,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  dot: {
    fontSize: 8,
  },
  label: {
    ...Typography.caption,
    fontWeight: '600',
  },
});
