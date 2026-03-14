import ReactNativeBiometrics, { BiometryTypes } from 'react-native-biometrics';
import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { StatusPill } from '../components/StatusPill';
import { Colors, Radii, Shadows, Spacing, Typography } from '../theme';

type AuthStatus = 'idle' | 'loading' | 'success' | 'error';

interface BiometryInfo {
  available: boolean;
  biometryType?: string;
  error?: string;
}

interface KeyInfo {
  exists: boolean;
}

const rnBiometrics = new ReactNativeBiometrics({ allowDeviceCredentials: true });

export const BiometricScreen: React.FC = () => {
  const [biometryInfo, setBiometryInfo] = useState<BiometryInfo | null>(null);
  const [keyInfo, setKeyInfo] = useState<KeyInfo | null>(null);
  const [authStatus, setAuthStatus] = useState<AuthStatus>('idle');
  const [authResult, setAuthResult] = useState<string | null>(null);
  const [logs, setLogs] = useState<string[]>([]);

  const addLog = (msg: string) => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs(prev => [`[${timestamp}] ${msg}`, ...prev.slice(0, 19)]);
  };

  const checkSensor = useCallback(async () => {
    addLog('Checking biometry sensor…');
    try {
      const result = await rnBiometrics.isSensorAvailable();
      setBiometryInfo({
        available: result.available,
        biometryType: result.biometryType,
        error: result.error,
      });
      addLog(`Sensor: ${result.available ? result.biometryType : 'Not available — ' + result.error}`);
    } catch (e: any) {
      addLog(`Error: ${e.message}`);
    }
  }, []);

  const checkKey = useCallback(async () => {
    addLog('Checking for stored key…');
    try {
      const result = await rnBiometrics.biometricKeysExist();
      setKeyInfo({ exists: result.keysExist });
      addLog(`Key exists: ${result.keysExist}`);
    } catch (e: any) {
      addLog(`Error: ${e.message}`);
    }
  }, []);

  const createKeys = async () => {
    addLog('Creating biometric key pair…');
    try {
      const result = await rnBiometrics.createKeys();
      addLog(`Public key created: ${result.publicKey.substring(0, 40)}…`);
      Alert.alert('Keys Created', `Public key:\n${result.publicKey.substring(0, 60)}…`);
      checkKey();
    } catch (e: any) {
      addLog(`Error creating keys: ${e.message}`);
    }
  };

  const deleteKeys = async () => {
    addLog('Deleting biometric keys…');
    try {
      const result = await rnBiometrics.deleteKeys();
      addLog(`Keys deleted: ${result.keysDeleted}`);
      setKeyInfo({ exists: false });
    } catch (e: any) {
      addLog(`Error deleting keys: ${e.message}`);
    }
  };

  const simplePrompt = async () => {
    setAuthStatus('loading');
    setAuthResult(null);
    addLog('Launching biometric prompt…');
    try {
      const result = await rnBiometrics.simplePrompt({
        promptMessage: 'Confirm your identity',
        cancelButtonText: 'Cancel',
        fallbackPromptMessage: 'Use device passcode',
      });
      if (result.success) {
        setAuthStatus('success');
        setAuthResult('Authentication successful ✓');
        addLog('Authentication SUCCEEDED');
      } else {
        setAuthStatus('error');
        setAuthResult(`Authentication cancelled: ${result.error}`);
        addLog(`Authentication CANCELLED: ${result.error}`);
      }
    } catch (e: any) {
      setAuthStatus('error');
      setAuthResult(`Error: ${e.message}`);
      addLog(`Authentication ERROR: ${e.message}`);
    }
  };

  const signPayload = async () => {
    setAuthStatus('loading');
    addLog('Signing payload with biometric key…');
    const payload = `native-explorer-${Date.now()}`;
    try {
      const result = await rnBiometrics.createSignature({
        promptMessage: 'Sign payload',
        payload,
        cancelButtonText: 'Cancel',
      });
      if (result.success) {
        setAuthStatus('success');
        setAuthResult(`Signature: ${result.signature?.substring(0, 40)}…`);
        addLog(`Signature created for payload: "${payload}"`);
      } else {
        setAuthStatus('error');
        setAuthResult(`Signing cancelled: ${result.error}`);
        addLog(`Signing FAILED: ${result.error}`);
      }
    } catch (e: any) {
      setAuthStatus('error');
      setAuthResult(`Error: ${e.message}`);
      addLog(`Signing ERROR: ${e.message}`);
    }
  };

  useEffect(() => {
    checkSensor();
    checkKey();
  }, [checkSensor, checkKey]);

  const biometryIcon =
    biometryInfo?.biometryType === BiometryTypes.FaceID ? '👤' :
    biometryInfo?.biometryType === BiometryTypes.TouchID ? '👆' :
    biometryInfo?.biometryType === BiometryTypes.Biometrics ? '🔏' : '🔒';

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}>

      {/* Sensor card */}
      <View style={[styles.card, Shadows.card]}>
        <Text style={styles.cardTitle}>Sensor Info</Text>
        <View style={styles.infoRow}>
          <Text style={styles.bigIcon}>{biometryIcon}</Text>
          <View style={styles.infoText}>
            <Text style={styles.infoLabel}>
              {biometryInfo?.biometryType ?? 'Checking…'}
            </Text>
            <StatusPill
              status={biometryInfo?.available ? 'success' : biometryInfo === null ? 'loading' : 'error'}
              label={biometryInfo?.available ? 'Available' : biometryInfo === null ? 'Checking' : 'Not available'}
            />
          </View>
        </View>
        {biometryInfo?.error && (
          <Text style={styles.errorNote}>{biometryInfo.error}</Text>
        )}
      </View>

      {/* Keys card */}
      <View style={[styles.card, Shadows.card]}>
        <Text style={styles.cardTitle}>Cryptographic Keys</Text>
        <View style={styles.statusRow}>
          <StatusPill
            status={keyInfo?.exists ? 'success' : 'idle'}
            label={keyInfo === null ? 'Checking' : keyInfo.exists ? 'Key pair exists' : 'No keys stored'}
          />
        </View>
        <View style={styles.buttonRow}>
          <TouchableOpacity style={[styles.btn, styles.btnPrimary]} onPress={createKeys}>
            <Text style={styles.btnText}>Create Keys</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.btn, styles.btnDanger, !keyInfo?.exists && styles.btnDisabled]}
            onPress={deleteKeys}
            disabled={!keyInfo?.exists}>
            <Text style={styles.btnText}>Delete Keys</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Auth actions */}
      <View style={[styles.card, Shadows.card]}>
        <Text style={styles.cardTitle}>Authentication</Text>
        {authResult && (
          <View style={[
            styles.resultBox,
            { borderColor: authStatus === 'success' ? Colors.success + '44' : Colors.error + '44' },
          ]}>
            <Text style={[
              styles.resultText,
              { color: authStatus === 'success' ? Colors.success : Colors.error },
            ]}>
              {authResult}
            </Text>
          </View>
        )}
        <TouchableOpacity
          style={[styles.btn, styles.btnPrimary, styles.btnFull, authStatus === 'loading' && styles.btnDisabled]}
          onPress={simplePrompt}
          disabled={authStatus === 'loading'}>
          <Text style={styles.btnText}>
            {authStatus === 'loading' ? 'Waiting…' : '🔐  Biometric Prompt'}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.btn, styles.btnSecondary, styles.btnFull,
            (!keyInfo?.exists || authStatus === 'loading') && styles.btnDisabled,
          ]}
          onPress={signPayload}
          disabled={!keyInfo?.exists || authStatus === 'loading'}>
          <Text style={[styles.btnText, { color: Colors.primary }]}>
            ✍️  Sign Payload (requires key)
          </Text>
        </TouchableOpacity>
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
  cardTitle: {
    ...Typography.h4,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  bigIcon: { fontSize: 40 },
  infoText: { gap: 6 },
  infoLabel: { ...Typography.h3, color: Colors.text },
  statusRow: { marginBottom: Spacing.xs },
  errorNote: { ...Typography.bodySmall, color: Colors.error },
  buttonRow: { flexDirection: 'row', gap: Spacing.sm },
  btn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: Radii.md,
    alignItems: 'center',
  },
  btnFull: { flex: undefined },
  btnPrimary: { backgroundColor: Colors.primary },
  btnSecondary: {
    backgroundColor: Colors.primary + '18',
    borderWidth: 1,
    borderColor: Colors.primary + '55',
  },
  btnDanger: { backgroundColor: Colors.error },
  btnDisabled: { opacity: 0.4 },
  btnText: { ...Typography.h4, color: Colors.white },
  resultBox: {
    padding: Spacing.sm,
    borderRadius: Radii.sm,
    borderWidth: 1,
    backgroundColor: Colors.surfaceElevated,
  },
  resultText: { ...Typography.bodySmall, lineHeight: 18 },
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
