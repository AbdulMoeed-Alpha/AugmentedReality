import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  AppState,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import ScreenHeader from '../components/ScreenHeader';
import { nfcService } from '../services/nfc/NfcService';
import { colors } from '../theme/colors';
import type { NfcAvailability, ScannedNfcTag } from '../types/nfc';

type NfcScreenProps = {
  onBack: () => void;
};

const statusCopy: Record<
  NfcAvailability,
  { label: string; detail: string; color: string }
> = {
  checking: {
    label: 'Checking NFC',
    detail: 'Confirming this device is ready to connect.',
    color: colors.gold,
  },
  ready: {
    label: 'NFC is ready',
    detail: 'Start a scan and hold a tag near the back of the phone.',
    color: colors.success,
  },
  disabled: {
    label: 'NFC is turned off',
    detail: 'Enable NFC in Android settings to continue.',
    color: colors.gold,
  },
  unsupported: {
    label: 'NFC is unavailable',
    detail: 'This device does not include supported NFC hardware.',
    color: colors.danger,
  },
  error: {
    label: 'NFC could not start',
    detail: 'Restart the app and try the connection again.',
    color: colors.danger,
  },
};

function errorMessage(error: unknown) {
  if (error instanceof Error && error.message) {
    return error.message;
  }

  return 'The NFC scan did not complete. Please try again.';
}

function NfcScreen({ onBack }: NfcScreenProps) {
  const [availability, setAvailability] = useState<NfcAvailability>('checking');
  const [isScanning, setIsScanning] = useState(false);
  const [tag, setTag] = useState<ScannedNfcTag | null>(null);
  const [error, setError] = useState<string | null>(null);

  const refreshAvailability = useCallback(async () => {
    setAvailability('checking');
    setAvailability(await nfcService.getAvailability());
  }, []);

  useEffect(() => {
    refreshAvailability();

    const subscription = AppState.addEventListener('change', state => {
      if (state === 'active') {
        refreshAvailability();
      }
    });

    return () => {
      subscription.remove();
      nfcService.cancelScan();
    };
  }, [refreshAvailability]);

  const scanTag = useCallback(async () => {
    setError(null);
    setTag(null);
    setIsScanning(true);

    try {
      setTag(await nfcService.scanNdefTag());
    } catch (scanError) {
      setError(errorMessage(scanError));
    } finally {
      await nfcService.cancelScan();
      setIsScanning(false);
      refreshAvailability();
    }
  }, [refreshAvailability]);

  const cancelScan = useCallback(async () => {
    await nfcService.cancelScan();
    setIsScanning(false);
  }, []);

  const status = useMemo(() => statusCopy[availability], [availability]);
  const canScan = availability === 'ready' && !isScanning;

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <ScreenHeader
          eyebrow="SMART CONNECTION"
          onBack={onBack}
          title="NFC Reader"
        />

        <View style={styles.hero}>
          <Text style={styles.heroTitle}>
            Tap into{'\n'}
            <Text style={styles.goldText}>what is nearby.</Text>
          </Text>
          <Text style={styles.heroDescription}>
            Read NDEF text, links, tag IDs, and technology information with a
            single scan.
          </Text>
        </View>

        <View style={styles.statusCard}>
          <View
            style={[styles.statusIndicator, { backgroundColor: status.color }]}
          />
          <View style={styles.statusText}>
            <Text style={styles.statusLabel}>{status.label}</Text>
            <Text style={styles.statusDetail}>{status.detail}</Text>
          </View>
          {availability === 'checking' ? (
            <ActivityIndicator color={status.color} />
          ) : null}
        </View>

        {isScanning ? (
          <View style={styles.scannerCard}>
            <View style={styles.scanHalo}>
              <View style={styles.nfcCircle}>
                <Text style={styles.nfcMark}>NFC</Text>
              </View>
            </View>
            <Text style={styles.scannerTitle}>Listening for a tag</Text>
            <Text style={styles.scannerDetail}>
              Keep the tag close until your device confirms the connection.
            </Text>
            <Pressable onPress={cancelScan} style={styles.secondaryButton}>
              <Text style={styles.secondaryButtonText}>Cancel scan</Text>
            </Pressable>
          </View>
        ) : (
          <Pressable
            accessibilityRole="button"
            disabled={!canScan}
            onPress={scanTag}
            style={({ pressed }) => [
              styles.primaryButton,
              !canScan && styles.buttonDisabled,
              pressed && canScan && styles.buttonPressed,
            ]}
          >
            <Text style={styles.primaryButtonText}>Start NFC scan</Text>
            <Text style={styles.primaryButtonArrow}>→</Text>
          </Pressable>
        )}

        {availability === 'disabled' && Platform.OS === 'android' ? (
          <Pressable
            accessibilityRole="button"
            onPress={nfcService.openSettings}
            style={styles.settingsButton}
          >
            <Text style={styles.settingsButtonText}>Open NFC settings</Text>
          </Pressable>
        ) : null}

        {error ? (
          <View style={styles.errorCard}>
            <Text style={styles.errorTitle}>Scan unsuccessful</Text>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        {tag ? (
          <View style={styles.resultCard}>
            <Text style={styles.sectionLabel}>LAST SCANNED TAG</Text>
            <InfoRow label="Tag ID" value={tag.id || 'Not provided'} />
            <InfoRow
              label="Technology"
              value={tag.technology.join(', ') || 'NDEF'}
            />
            {tag.records.length ? (
              tag.records.map((record, index) => (
                <InfoRow
                  key={`${record.type}-${index}`}
                  label={`${record.type} record`}
                  value={record.value}
                />
              ))
            ) : (
              <InfoRow label="NDEF data" value="No NDEF records found." />
            )}
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text selectable style={styles.infoValue}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingHorizontal: 24,
    paddingBottom: 48,
  },
  hero: {
    paddingBottom: 28,
    paddingTop: 28,
  },
  heroTitle: {
    color: colors.ivory,
    fontSize: 38,
    fontWeight: '800',
    letterSpacing: -1.2,
    lineHeight: 44,
  },
  goldText: {
    color: colors.gold,
  },
  heroDescription: {
    color: colors.textMuted,
    fontSize: 14,
    lineHeight: 22,
    marginTop: 12,
    maxWidth: 340,
  },
  statusCard: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 18,
    borderWidth: 1,
    flexDirection: 'row',
    padding: 18,
  },
  statusIndicator: {
    borderRadius: 6,
    height: 10,
    marginRight: 12,
    width: 10,
  },
  statusText: {
    flex: 1,
    paddingRight: 8,
  },
  statusLabel: {
    color: colors.ivory,
    fontSize: 15,
    fontWeight: '800',
  },
  statusDetail: {
    color: colors.textMuted,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 3,
  },
  primaryButton: {
    alignItems: 'center',
    backgroundColor: colors.gold,
    borderRadius: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 18,
    paddingHorizontal: 20,
    paddingVertical: 17,
  },
  primaryButtonText: {
    color: colors.background,
    fontSize: 15,
    fontWeight: '900',
  },
  primaryButtonArrow: {
    color: colors.background,
    fontSize: 19,
    marginLeft: 10,
  },
  buttonDisabled: {
    backgroundColor: '#4B493E',
  },
  buttonPressed: {
    opacity: 0.82,
  },
  settingsButton: {
    alignItems: 'center',
    padding: 16,
  },
  settingsButtonText: {
    color: colors.gold,
    fontSize: 14,
    fontWeight: '700',
  },
  scannerCard: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: '#4A4210',
    borderRadius: 22,
    borderWidth: 1,
    marginTop: 18,
    padding: 28,
  },
  scanHalo: {
    alignItems: 'center',
    borderColor: '#615711',
    borderRadius: 50,
    borderWidth: 1,
    height: 100,
    justifyContent: 'center',
    width: 100,
  },
  nfcCircle: {
    alignItems: 'center',
    borderColor: colors.gold,
    borderRadius: 34,
    borderWidth: 2,
    height: 68,
    justifyContent: 'center',
    width: 68,
  },
  nfcMark: {
    color: colors.ivory,
    fontSize: 15,
    fontWeight: '900',
  },
  scannerTitle: {
    color: colors.ivory,
    fontSize: 19,
    fontWeight: '800',
    marginTop: 18,
  },
  scannerDetail: {
    color: colors.textMuted,
    fontSize: 13,
    lineHeight: 20,
    marginTop: 7,
    textAlign: 'center',
  },
  secondaryButton: {
    borderColor: colors.gold,
    borderRadius: 12,
    borderWidth: 1,
    marginTop: 20,
    paddingHorizontal: 22,
    paddingVertical: 11,
  },
  secondaryButtonText: {
    color: colors.gold,
    fontSize: 13,
    fontWeight: '800',
  },
  resultCard: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 18,
    borderWidth: 1,
    marginTop: 18,
    padding: 18,
  },
  sectionLabel: {
    color: colors.gold,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 2,
    marginBottom: 2,
  },
  infoRow: {
    borderBottomColor: colors.border,
    borderBottomWidth: StyleSheet.hairlineWidth,
    paddingVertical: 13,
  },
  infoLabel: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 4,
  },
  infoValue: {
    color: colors.ivory,
    fontSize: 14,
    lineHeight: 20,
  },
  errorCard: {
    backgroundColor: '#1A0D0B',
    borderColor: '#52211B',
    borderRadius: 16,
    borderWidth: 1,
    marginTop: 18,
    padding: 16,
  },
  errorTitle: {
    color: colors.danger,
    fontSize: 14,
    fontWeight: '800',
  },
  errorText: {
    color: '#E9A39C',
    fontSize: 12,
    lineHeight: 18,
    marginTop: 4,
  },
});

export default NfcScreen;
