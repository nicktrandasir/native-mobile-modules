import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  NativeModules,
  NativeEventEmitter,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { check, request, PERMISSIONS, RESULTS, Permission } from 'react-native-permissions';
import { StatusPill } from '../components/StatusPill';
import { Colors, Radii, Shadows, Spacing, Typography } from '../theme';

type RecordingState = 'idle' | 'recording' | 'stopped';
type PlaybackState = 'idle' | 'playing';

const formatTime = (ms: number): string => {
  const totalSec = Math.floor(ms / 1000);
  const min = Math.floor(totalSec / 60).toString().padStart(2, '0');
  const sec = (totalSec % 60).toString().padStart(2, '0');
  return `${min}:${sec}`;
};

export const AudioScreen: React.FC = () => {
  const [hasPermission, setHasPermission] = useState(false);
  const [recordState, setRecordState] = useState<RecordingState>('idle');
  const [playState, setPlayState] = useState<PlaybackState>('idle');
  const [elapsed, setElapsed] = useState(0);
  const [logs, setLogs] = useState<string[]>([]);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const pulseLoop = useRef<Animated.CompositeAnimation | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const addLog = (msg: string) => {
    const ts = new Date().toLocaleTimeString();
    setLogs(prev => [`[${ts}] ${msg}`, ...prev.slice(0, 14)]);
  };

  const startPulse = () => {
    pulseLoop.current = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.15, duration: 500, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
      ]),
    );
    pulseLoop.current.start();
  };

  const stopPulse = () => {
    pulseLoop.current?.stop();
    Animated.timing(pulseAnim, { toValue: 1, duration: 200, useNativeDriver: true }).start();
  };

  const requestMicPermission = useCallback(async () => {
    const permission: Permission = Platform.select({
      ios: PERMISSIONS.IOS.MICROPHONE,
      android: PERMISSIONS.ANDROID.RECORD_AUDIO,
    }) as Permission;

    const status = await check(permission);
    if (status === RESULTS.GRANTED) {
      setHasPermission(true);
      addLog('Microphone permission: granted');
      return true;
    }
    const result = await request(permission);
    const granted = result === RESULTS.GRANTED;
    setHasPermission(granted);
    addLog(`Microphone permission: ${result}`);
    return granted;
  }, []);

  useEffect(() => {
    requestMicPermission();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [requestMicPermission]);

  const startRecording = async () => {
    if (!hasPermission) {
      const granted = await requestMicPermission();
      if (!granted) { Alert.alert('Permission denied', 'Microphone access is required'); return; }
    }
    addLog('Recording started (demo timer)');
    setRecordState('recording');
    setElapsed(0);
    startPulse();
    timerRef.current = setInterval(() => {
      setElapsed(prev => prev + 100);
    }, 100);
  };

  const stopRecording = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
    setRecordState('stopped');
    stopPulse();
    addLog(`Recording stopped at ${formatTime(elapsed)}`);
  };

  const startPlayback = () => {
    if (recordState !== 'stopped') {
      Alert.alert('No recording', 'Record something first');
      return;
    }
    addLog('Playback started (demo)');
    setPlayState('playing');
    const duration = elapsed;
    let current = 0;
    timerRef.current = setInterval(() => {
      current += 100;
      if (current >= duration) {
        if (timerRef.current) clearInterval(timerRef.current);
        timerRef.current = null;
        setPlayState('idle');
        addLog('Playback finished');
      }
    }, 100);
  };

  const stopPlayback = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
    setPlayState('idle');
    addLog('Playback stopped');
  };

  const meteringBars = Array.from({ length: 24 }, (_, i) => {
    const active = recordState === 'recording' && Math.random() > 0.3;
    return { active, i };
  });

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

      {!hasPermission && (
        <View style={[styles.card, styles.warningCard]}>
          <Text style={styles.warningText}>🎤 Microphone permission required</Text>
          <TouchableOpacity style={styles.smallBtn} onPress={requestMicPermission}>
            <Text style={styles.smallBtnText}>Grant Access</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Info banner */}
      <View style={[styles.card, styles.infoCard]}>
        <Text style={styles.infoText}>
          ℹ️  Audio recording uses a demo timer. The react-native-audio-recorder-player library
          is not yet compatible with RN 0.84 New Architecture. Swap in @react-native-community/audio-api
          or expo-av when available.
        </Text>
      </View>

      {/* Recorder card */}
      <View style={[styles.card, Shadows.card]}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>Recorder</Text>
          <StatusPill
            status={recordState === 'recording' ? 'active' : recordState === 'stopped' ? 'success' : 'idle'}
            label={recordState.charAt(0).toUpperCase() + recordState.slice(1)}
          />
        </View>

        <View style={styles.meteringContainer}>
          {meteringBars.map(({ active, i }) => (
            <View
              key={i}
              style={[
                styles.meteringBar,
                {
                  backgroundColor: active ? Colors.accentGreen : Colors.border,
                  height: active ? 20 + Math.random() * 20 : 8,
                },
              ]}
            />
          ))}
        </View>

        <Animated.View style={[styles.timerRow, { transform: [{ scale: pulseAnim }] }]}>
          <Text style={[styles.timer, recordState === 'recording' && { color: Colors.accentGreen }]}>
            {formatTime(elapsed)}
          </Text>
        </Animated.View>

        <View style={styles.btnRow}>
          {recordState !== 'recording' ? (
            <TouchableOpacity style={[styles.actionBtn, { backgroundColor: Colors.accentGreen }]} onPress={startRecording}>
              <Text style={styles.actionIcon}>⏺</Text>
              <Text style={styles.actionLabel}>Record</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={[styles.actionBtn, { backgroundColor: Colors.error }]} onPress={stopRecording}>
              <Text style={styles.actionIcon}>⏹</Text>
              <Text style={styles.actionLabel}>Stop</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Player card */}
      <View style={[styles.card, Shadows.card]}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>Playback</Text>
          <StatusPill
            status={playState === 'playing' ? 'active' : 'idle'}
            label={recordState === 'stopped' ? (playState === 'playing' ? 'Playing' : 'Ready') : 'No recording'}
          />
        </View>

        <View style={styles.btnRow}>
          {playState === 'idle' ? (
            <TouchableOpacity
              style={[styles.actionBtn, { backgroundColor: recordState === 'stopped' ? Colors.accentBlue : Colors.surfaceElevated }]}
              onPress={startPlayback}
              disabled={recordState !== 'stopped'}>
              <Text style={styles.actionIcon}>▶️</Text>
              <Text style={[styles.actionLabel, recordState !== 'stopped' && { color: Colors.textMuted }]}>Play</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={[styles.actionBtn, { backgroundColor: Colors.error }]} onPress={stopPlayback}>
              <Text style={styles.actionIcon}>⏹</Text>
              <Text style={styles.actionLabel}>Stop</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Log */}
      <View style={[styles.card, styles.logCard, Shadows.card]}>
        <Text style={styles.cardTitle}>Event Log</Text>
        {logs.length === 0 ? (
          <Text style={styles.logEmpty}>No events yet…</Text>
        ) : (
          logs.map((log, i) => (
            <Text key={i} style={styles.logLine}>{log}</Text>
          ))
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.lg, gap: Spacing.md },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTitle: { ...Typography.h4, color: Colors.textSecondary },
  warningCard: { backgroundColor: Colors.warning + '18', borderColor: Colors.warning + '44' },
  warningText: { ...Typography.body, color: Colors.warning },
  infoCard: { backgroundColor: Colors.primary + '12', borderColor: Colors.primary + '44' },
  infoText: { ...Typography.bodySmall, color: Colors.textSecondary, lineHeight: 20 },
  smallBtn: {
    backgroundColor: Colors.warning,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radii.md,
    alignSelf: 'flex-start',
  },
  smallBtnText: { ...Typography.bodySmall, color: Colors.white, fontWeight: '700' },
  meteringContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: 44,
    gap: 3,
    paddingVertical: 4,
  },
  meteringBar: {
    flex: 1,
    borderRadius: 2,
    minHeight: 4,
  },
  timerRow: { alignItems: 'center', paddingVertical: Spacing.xs },
  timer: { ...Typography.h1, color: Colors.text, fontVariant: ['tabular-nums'] as any },
  btnRow: { flexDirection: 'row', gap: Spacing.sm },
  actionBtn: {
    flex: 1,
    paddingVertical: Spacing.md,
    borderRadius: Radii.md,
    alignItems: 'center',
    gap: 4,
  },
  actionIcon: { fontSize: 20 },
  actionLabel: { ...Typography.caption, color: Colors.white, fontWeight: '700' },
  logCard: { backgroundColor: Colors.surfaceElevated },
  logEmpty: { ...Typography.bodySmall, color: Colors.textMuted, fontStyle: 'italic' },
  logLine: {
    ...Typography.mono,
    color: Colors.textSecondary,
    paddingVertical: 2,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
});
