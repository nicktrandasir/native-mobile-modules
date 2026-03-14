import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  Camera,
  CameraDevice,
  useCameraDevice,
  useCameraPermission,
} from 'react-native-vision-camera';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, Radii, Shadows, Spacing, Typography } from '../theme';

export const CameraScreen: React.FC = () => {
  const insets = useSafeAreaInsets();
  const { hasPermission, requestPermission } = useCameraPermission();
  const [cameraPosition, setCameraPosition] = useState<'front' | 'back'>('back');
  const [flashMode, setFlashMode] = useState<'off' | 'on' | 'auto'>('off');
  const [isRecording, setIsRecording] = useState(false);
  const [lastCapture, setLastCapture] = useState<string | null>(null);
  const cameraRef = useRef<Camera>(null);
  const device = useCameraDevice(cameraPosition);

  useEffect(() => {
    if (!hasPermission) {
      requestPermission();
    }
  }, [hasPermission, requestPermission]);

  const takePhoto = useCallback(async () => {
    if (!cameraRef.current) return;
    try {
      const photo = await cameraRef.current.takePhoto({
        flash: flashMode,
      });
      setLastCapture(photo.path);
      Alert.alert('Photo Captured', `Saved to: ${photo.path}`, [{ text: 'OK' }]);
    } catch (e: any) {
      Alert.alert('Error', e.message);
    }
  }, [flashMode]);

  const startRecording = useCallback(async () => {
    if (!cameraRef.current || isRecording) return;
    setIsRecording(true);
    try {
      cameraRef.current.startRecording({
        flash: flashMode === 'on' ? 'on' : 'off',
        onRecordingFinished: video => {
          setIsRecording(false);
          setLastCapture(video.path);
          Alert.alert('Video Saved', `Path: ${video.path}`);
        },
        onRecordingError: error => {
          setIsRecording(false);
          Alert.alert('Recording Error', error.message);
        },
      });
    } catch (e: any) {
      setIsRecording(false);
      Alert.alert('Error', e.message);
    }
  }, [flashMode, isRecording]);

  const stopRecording = useCallback(async () => {
    if (!cameraRef.current || !isRecording) return;
    await cameraRef.current.stopRecording();
  }, [isRecording]);

  const toggleFlash = () => {
    setFlashMode(prev =>
      prev === 'off' ? 'on' : prev === 'on' ? 'auto' : 'off',
    );
  };

  const flashIcon = flashMode === 'on' ? '⚡' : flashMode === 'auto' ? '🔆' : '✕';

  if (!hasPermission) {
    return (
      <View style={styles.centered}>
        <Text style={styles.permText}>📷</Text>
        <Text style={styles.permTitle}>Camera Permission Required</Text>
        <Text style={styles.permSubtitle}>
          Grant camera access to explore this module
        </Text>
        <TouchableOpacity style={styles.permBtn} onPress={requestPermission}>
          <Text style={styles.permBtnText}>Grant Permission</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!device) {
    return (
      <View style={styles.centered}>
        <Text style={styles.permText}>🚫</Text>
        <Text style={styles.permTitle}>No Camera Device</Text>
        <Text style={styles.permSubtitle}>No {cameraPosition} camera found on this device</Text>
        <TouchableOpacity
          style={styles.permBtn}
          onPress={() => setCameraPosition(p => p === 'back' ? 'front' : 'back')}>
          <Text style={styles.permBtnText}>Switch Camera</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <Camera
        ref={cameraRef}
        style={StyleSheet.absoluteFill}
        device={device}
        isActive={true}
        photo={true}
        video={true}
        audio={true}
      />

      {/* Top controls */}
      <View style={[styles.topBar, { paddingTop: insets.top + Spacing.sm }]}>
        <TouchableOpacity style={styles.iconBtn} onPress={toggleFlash}>
          <Text style={styles.iconBtnText}>{flashIcon}</Text>
          <Text style={styles.iconBtnLabel}>
            {flashMode.charAt(0).toUpperCase() + flashMode.slice(1)}
          </Text>
        </TouchableOpacity>
        <View style={styles.topCenter}>
          {isRecording && (
            <View style={styles.recBadge}>
              <View style={styles.recDot} />
              <Text style={styles.recLabel}>REC</Text>
            </View>
          )}
        </View>
        <TouchableOpacity
          style={styles.iconBtn}
          onPress={() => setCameraPosition(p => p === 'back' ? 'front' : 'back')}>
          <Text style={styles.iconBtnText}>🔄</Text>
          <Text style={styles.iconBtnLabel}>Flip</Text>
        </TouchableOpacity>
      </View>

      {/* Bottom controls */}
      <View style={[styles.bottomBar, { paddingBottom: insets.bottom + Spacing.lg }]}>
        {/* Video toggle */}
        <TouchableOpacity
          style={[styles.sideBtn, isRecording && styles.sideBtnActive]}
          onPress={isRecording ? stopRecording : startRecording}>
          <Text style={styles.sideBtnText}>{isRecording ? '⏹' : '⏺'}</Text>
          <Text style={styles.sideBtnLabel}>{isRecording ? 'Stop' : 'Video'}</Text>
        </TouchableOpacity>

        {/* Shutter */}
        <TouchableOpacity
          style={[styles.shutter, isRecording && styles.shutterDisabled]}
          onPress={takePhoto}
          disabled={isRecording}>
          <View style={styles.shutterInner} />
        </TouchableOpacity>

        {/* Placeholder for balance */}
        <View style={styles.sideBtn} />
      </View>

      {/* Device info overlay */}
      <View style={[styles.deviceInfo, { bottom: insets.bottom + 120 }]}>
        <Text style={styles.deviceInfoText}>
          {device.name} · {cameraPosition}
        </Text>
        {device.maxZoom > 1 && (
          <Text style={styles.deviceInfoText}>
            Zoom: 1× – {device.maxZoom.toFixed(1)}×
          </Text>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#000' },
  centered: {
    flex: 1,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
    gap: Spacing.md,
  },
  permText: { fontSize: 60 },
  permTitle: { ...Typography.h2, color: Colors.text, textAlign: 'center' },
  permSubtitle: { ...Typography.body, color: Colors.textSecondary, textAlign: 'center' },
  permBtn: {
    backgroundColor: Colors.accentBlue,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: Radii.full,
    marginTop: Spacing.sm,
  },
  permBtnText: { ...Typography.h4, color: Colors.white },

  topBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  topCenter: { flex: 1, alignItems: 'center' },
  iconBtn: { alignItems: 'center', gap: 2 },
  iconBtnText: { fontSize: 22 },
  iconBtnLabel: { ...Typography.caption, color: Colors.white },
  recBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,0,0,0.7)',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: Radii.full,
  },
  recDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#fff' },
  recLabel: { ...Typography.caption, color: Colors.white, fontWeight: '700' },

  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  shutter: {
    width: 78,
    height: 78,
    borderRadius: 39,
    borderWidth: 4,
    borderColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shutterInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.white,
  },
  shutterDisabled: { opacity: 0.4 },
  sideBtn: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sideBtnActive: { backgroundColor: 'rgba(255,80,80,0.4)' },
  sideBtnText: { fontSize: 22 },
  sideBtnLabel: { ...Typography.caption, color: Colors.white, marginTop: 2 },

  deviceInfo: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    gap: 2,
  },
  deviceInfoText: {
    ...Typography.caption,
    color: 'rgba(255,255,255,0.6)',
    backgroundColor: 'rgba(0,0,0,0.3)',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: Radii.full,
    overflow: 'hidden',
  },
});
