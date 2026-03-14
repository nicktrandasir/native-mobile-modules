import React from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Colors, Radii, Shadows, Spacing, Typography } from '../theme';

interface ModuleCardProps {
  title: string;
  description: string;
  icon: string;
  accentColor: string;
  badge?: string;
  onPress: () => void;
}

export const ModuleCard: React.FC<ModuleCardProps> = ({
  title,
  description,
  icon,
  accentColor,
  badge,
  onPress,
}) => {
  return (
    <TouchableOpacity
      style={[styles.card, Shadows.card]}
      onPress={onPress}
      activeOpacity={0.75}>
      <View style={[styles.iconContainer, { backgroundColor: accentColor + '22', borderColor: accentColor + '44' }]}>
        <Text style={styles.icon}>{icon}</Text>
      </View>
      <View style={styles.content}>
        <View style={styles.titleRow}>
          <Text style={styles.title}>{title}</Text>
          {badge && (
            <View style={[styles.badge, { backgroundColor: accentColor + '33', borderColor: accentColor + '66' }]}>
              <Text style={[styles.badgeText, { color: accentColor }]}>{badge}</Text>
            </View>
          )}
        </View>
        <Text style={styles.description} numberOfLines={2}>{description}</Text>
      </View>
      <View style={[styles.arrow, { backgroundColor: accentColor + '22' }]}>
        <Text style={[styles.arrowText, { color: accentColor }]}>›</Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  iconContainer: {
    width: 54,
    height: 54,
    borderRadius: Radii.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  icon: {
    fontSize: 26,
  },
  content: {
    flex: 1,
    gap: 4,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  title: {
    ...Typography.h4,
    color: Colors.text,
  },
  description: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
    lineHeight: 18,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: Radii.full,
    borderWidth: 1,
  },
  badgeText: {
    ...Typography.caption,
    fontWeight: '600',
  },
  arrow: {
    width: 32,
    height: 32,
    borderRadius: Radii.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: Spacing.sm,
  },
  arrowText: {
    fontSize: 22,
    fontWeight: '700',
    marginTop: -2,
  },
});
