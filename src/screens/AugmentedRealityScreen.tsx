import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  Camera,
  useCameraDevice,
  useCameraPermission,
  useFrameProcessor,
  type Frame,
} from 'react-native-vision-camera';
import { useImageLabeler } from 'react-native-vision-camera-image-labeler';
import { Worklets } from 'react-native-worklets-core';
import { SafeAreaView } from 'react-native-safe-area-context';

import ScreenHeader from '../components/ScreenHeader';
import { colors } from '../theme/colors';
import { hasApiKey } from '../config/aiConfig';
import {
  analyzeFrame,
  type AreaKey,
  type SceneAnalysis,
} from '../services/ai/visionAnalyzer';

type AugmentedRealityScreenProps = {
  onBack: () => void;
  onOpenObjectDetection: () => void;
};

type AreaOption = {
  key: AreaKey;
  title: string;
  label: string;
  scanTarget: string;
};

const AREA_OPTIONS: AreaOption[] = [
  {
    key: 'room',
    title: 'Room',
    label: 'Layout',
    scanTarget: 'Point at the wall, floor, or empty corner.',
  },
  {
    key: 'table',
    title: 'Table',
    label: 'Surface',
    scanTarget: 'Point at the table top and keep the edges visible.',
  },
  {
    key: 'bathroom',
    title: 'Bathroom',
    label: 'Utility',
    scanTarget: 'Point at the sink, mirror, or shower wall.',
  },
  {
    key: 'kitchen',
    title: 'Kitchen',
    label: 'Prep zone',
    scanTarget: 'Point at the counter or cabinet line.',
  },
];

type ImageLabelResult = {
  confidence?: number;
  label?: string;
};

function titleCase(value: string) {
  return value
    .split(/\s+/)
    .filter(Boolean)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

function parseImageLabels(value: unknown): ImageLabelResult[] {
  if (!Array.isArray(value)) {
    return [];
  }

  const labels: ImageLabelResult[] = [];
  value.forEach(item => {
    if (!item || typeof item !== 'object') {
      return;
    }
    const candidate = item as Record<string, unknown>;
    const label =
      typeof candidate.label === 'string' ? candidate.label : undefined;
    const confidence =
      typeof candidate.confidence === 'number'
        ? candidate.confidence
        : undefined;
    if (label) {
      labels.push({ confidence, label });
    }
  });

  return labels.sort((a, b) => (b.confidence ?? 0) - (a.confidence ?? 0));
}

function AugmentedRealityScreen({
  onBack,
  onOpenObjectDetection,
}: AugmentedRealityScreenProps) {
  const [selectedArea, setSelectedArea] = useState<AreaKey>('table');
  const [isScanning, setIsScanning] = useState(false);
  const [isCameraReady, setIsCameraReady] = useState(false);
  const [liveLabel, setLiveLabel] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<SceneAnalysis | null>(null);
  const [scanStatus, setScanStatus] = useState(
    'Choose an area and start the AR camera.',
  );

  const cameraRef = useRef<Camera>(null);
  const isScanningRef = useRef(false);

  const device = useCameraDevice('back');
  const { hasPermission, requestPermission } = useCameraPermission();
  const { scanImage } = useImageLabeler({ minConfidence: 0.4 });

  const activeArea = useMemo(
    () => AREA_OPTIONS.find(option => option.key === selectedArea)!,
    [selectedArea],
  );

  useEffect(() => {
    isScanningRef.current = isScanning;
  }, [isScanning]);

  // Live on-device labels: detect what the camera is pointed at in real time.
  const updateLiveLabel = useMemo(() => {
    const update = (rawLabels: unknown) => {
      if (!isScanningRef.current) {
        return;
      }
      const labels = parseImageLabels(rawLabels);
      setLiveLabel(labels[0]?.label ? titleCase(labels[0].label) : '');
    };
    return Worklets.createRunOnJS(update);
  }, []);

  const frameProcessor = useFrameProcessor(
    (frame: Frame) => {
      'worklet';
      const labels = scanImage(frame);
      updateLiveLabel(labels);
    },
    [scanImage, updateLiveLabel],
  );

  const startArCamera = async () => {
    if (!hasPermission) {
      const granted = await requestPermission();
      if (!granted) {
        setScanStatus('Camera permission was not granted.');
        Alert.alert(
          'Camera permission needed',
          'Enable camera access in Settings to use the AR viewer.',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Open Settings', onPress: Linking.openSettings },
          ],
        );
        return;
      }
    }

    isScanningRef.current = true;
    setIsScanning(true);
    setScanStatus(
      `Live AR camera started. Aim at the ${activeArea.title.toLowerCase()}, then tap Analyze.`,
    );
  };

  const stopArCamera = () => {
    isScanningRef.current = false;
    setIsScanning(false);
    setIsCameraReady(false);
    setLiveLabel('');
    setScanStatus('AR camera paused. Start again when you are ready.');
  };

  const selectArea = (area: AreaKey) => {
    const nextArea = AREA_OPTIONS.find(option => option.key === area)!;
    setSelectedArea(area);
    setAnalysis(null);
    setScanStatus(
      isScanning
        ? `Now scanning the ${nextArea.title.toLowerCase()}. Tap Analyze.`
        : `Ready to scan the ${nextArea.title.toLowerCase()}.`,
    );
  };

  const analyzeCurrentScene = async () => {
    if (!isScanning || !isCameraReady || !cameraRef.current) {
      setScanStatus('Wait for the camera to be live before analyzing.');
      return;
    }
    if (!hasApiKey()) {
      Alert.alert(
        'AI key needed',
        'Add your Anthropic API key in src/config/aiConfig.ts to get real-time suggestions.',
      );
      return;
    }

    setIsAnalyzing(true);
    setScanStatus('Capturing the scene and asking the AI…');

    try {
      const photo = await cameraRef.current.takePhoto({
        enableShutterSound: false,
        flash: 'off',
      });
      const result = await analyzeFrame(photo.path, selectedArea);
      setAnalysis(result);
      setScanStatus(`AI detected: ${result.detected}.`);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Analysis failed.';
      setScanStatus(message);
      Alert.alert('Analysis failed', message);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <ScreenHeader
          eyebrow="LIVE AR VIEWER"
          onBack={onBack}
          title="Augmented Reality"
        />

        <Pressable
          accessibilityRole="button"
          onPress={onOpenObjectDetection}
          style={({ pressed }) => [
            styles.detectButton,
            pressed && styles.detectButtonPressed,
          ]}
        >
          <View>
            <Text style={styles.detectButtonLabel}>New live screen</Text>
            <Text style={styles.detectButtonTitle}>Open Object Detector</Text>
          </View>
          <Text style={styles.detectButtonArrow}>›</Text>
        </Pressable>

        <View style={styles.hero}>
          <View style={styles.heroCopy}>
            <Text style={styles.kicker}>Real camera + AI</Text>
            <Text style={styles.title}>See what belongs in your space.</Text>
            <Text style={styles.description}>
              Open the camera, point at a surface, and tap Analyze. The AI looks
              at your real space and suggests what to place or design there.
            </Text>
          </View>
          <View style={styles.lens}>
            <View style={styles.lensRing}>
              <Text style={styles.lensText}>AR</Text>
            </View>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Choose what you are scanning</Text>
        <View style={styles.areaGrid}>
          {AREA_OPTIONS.map(option => {
            const isActive = option.key === selectedArea;

            return (
              <Pressable
                accessibilityRole="button"
                key={option.key}
                onPress={() => selectArea(option.key)}
                style={({ pressed }) => [
                  styles.areaCard,
                  isActive && styles.areaCardActive,
                  pressed && styles.pressed,
                ]}
              >
                <Text
                  style={[
                    styles.areaLabel,
                    isActive && styles.areaLabelActive,
                  ]}
                >
                  {option.label}
                </Text>
                <Text
                  style={[
                    styles.areaTitle,
                    isActive && styles.areaTitleActive,
                  ]}
                >
                  {option.title}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.cameraPanel}>
          <View style={styles.cameraViewport}>
            {isScanning && hasPermission && device ? (
              <Camera
                ref={cameraRef}
                device={device}
                enableZoomGesture
                frameProcessor={frameProcessor}
                isActive={isScanning}
                onError={error => {
                  setScanStatus(error.message);
                  Alert.alert('Camera error', error.message);
                }}
                onInitialized={() => {
                  setIsCameraReady(true);
                  setScanStatus(
                    'Camera is live. Aim at your space and tap Analyze.',
                  );
                }}
                photo
                pixelFormat="yuv"
                resizeMode="cover"
                style={StyleSheet.absoluteFill}
              />
            ) : (
              <View style={styles.cameraPlaceholder}>
                <View style={styles.focusFrame}>
                  <View style={styles.focusDot} />
                </View>
                <Text style={styles.placeholderTitle}>
                  {device
                    ? activeArea.scanTarget
                    : 'No back camera was found on this device.'}
                </Text>
              </View>
            )}

            <View style={styles.scanOverlay}>
              <Text style={styles.overlayLabel}>Detecting</Text>
              <Text style={styles.overlayTitle}>
                {liveLabel || activeArea.title}
              </Text>
              <Text style={styles.overlayHint}>
                {isCameraReady ? 'Live' : isScanning ? 'Starting' : 'Paused'}
              </Text>
            </View>

            {isAnalyzing ? (
              <View style={styles.analyzingOverlay} pointerEvents="none">
                <ActivityIndicator color={colors.gold} size="large" />
                <Text style={styles.analyzingText}>Analyzing your space…</Text>
              </View>
            ) : null}

            <View pointerEvents="none" style={styles.scanLine} />
          </View>

          <View style={styles.cameraFooter}>
            <View style={styles.statusBlock}>
              <Text style={styles.statusLabel}>AR camera</Text>
              <Text style={styles.statusText}>{scanStatus}</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              disabled={!device}
              onPress={isScanning ? stopArCamera : startArCamera}
              style={({ pressed }) => [
                styles.cameraButton,
                !device && styles.cameraButtonDisabled,
                pressed && styles.cameraButtonPressed,
              ]}
            >
              <Text style={styles.cameraButtonText}>
                {isScanning ? 'Pause AR' : 'Open AR'}
              </Text>
            </Pressable>
          </View>

          <View style={styles.analyzeBar}>
            <Pressable
              accessibilityRole="button"
              disabled={!isScanning || !isCameraReady || isAnalyzing}
              onPress={analyzeCurrentScene}
              style={({ pressed }) => [
                styles.analyzeButton,
                (!isScanning || !isCameraReady || isAnalyzing) &&
                  styles.analyzeButtonDisabled,
                pressed && styles.analyzeButtonPressed,
              ]}
            >
              <Text style={styles.analyzeButtonText}>
                {isAnalyzing ? 'Analyzing…' : 'Analyze with AI'}
              </Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.recommendationPanel}>
          <Text style={styles.sectionTitle}>AI suggestions</Text>
          {analysis ? (
            <>
              <View style={styles.detectedRow}>
                <Text style={styles.detectedLabel}>Detected</Text>
                <Text style={styles.detectedValue}>{analysis.detected}</Text>
              </View>
              {analysis.summary ? (
                <Text style={styles.guidance}>{analysis.summary}</Text>
              ) : null}

              <View style={styles.suggestionList}>
                {analysis.suggestions.map((suggestion, index) => (
                  <View
                    key={`${suggestion.label}-${index}`}
                    style={styles.suggestionRow}
                  >
                    <View style={styles.toolDot} />
                    <View style={styles.suggestionTextBlock}>
                      <Text style={styles.suggestionLabel}>
                        {suggestion.label}
                      </Text>
                      {suggestion.note ? (
                        <Text style={styles.suggestionNote}>
                          {suggestion.note}
                        </Text>
                      ) : null}
                    </View>
                  </View>
                ))}
              </View>
            </>
          ) : (
            <Text style={styles.guidance}>
              {hasApiKey()
                ? 'Open the camera, aim at your space, and tap “Analyze with AI” to get real suggestions for what to place or design here.'
                : 'Add your Anthropic API key in src/config/aiConfig.ts to enable real-time AI suggestions.'}
            </Text>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingBottom: 34,
    paddingHorizontal: 22,
  },
  hero: {
    alignItems: 'center',
    backgroundColor: '#0D1110',
    borderColor: '#26322D',
    borderRadius: 24,
    borderWidth: 1,
    flexDirection: 'row',
    marginTop: 18,
    overflow: 'hidden',
    padding: 20,
  },
  heroCopy: {
    flex: 1,
    paddingRight: 14,
  },
  kicker: {
    color: colors.gold,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  title: {
    color: colors.ivory,
    fontSize: 28,
    fontWeight: '900',
    lineHeight: 33,
    marginTop: 10,
  },
  description: {
    color: colors.textMuted,
    fontSize: 14,
    lineHeight: 21,
    marginTop: 10,
  },
  lens: {
    alignItems: 'center',
    backgroundColor: '#071C1B',
    borderColor: '#1C5D53',
    borderRadius: 42,
    borderWidth: 1,
    height: 84,
    justifyContent: 'center',
    width: 84,
  },
  lensRing: {
    alignItems: 'center',
    borderColor: colors.gold,
    borderRadius: 28,
    borderWidth: 2,
    height: 56,
    justifyContent: 'center',
    width: 56,
  },
  lensText: {
    color: colors.gold,
    fontSize: 18,
    fontWeight: '900',
  },
  detectButton: {
    alignItems: 'center',
    backgroundColor: '#101815',
    borderColor: '#2E4A42',
    borderRadius: 18,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 14,
    minHeight: 68,
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  detectButtonPressed: {
    opacity: 0.78,
    transform: [{ scale: 0.99 }],
  },
  detectButtonLabel: {
    color: colors.gold,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.6,
    textTransform: 'uppercase',
  },
  detectButtonTitle: {
    color: colors.ivory,
    fontSize: 18,
    fontWeight: '900',
    marginTop: 4,
  },
  detectButtonArrow: {
    color: colors.gold,
    fontSize: 34,
    fontWeight: '300',
  },
  sectionTitle: {
    color: colors.ivory,
    fontSize: 18,
    fontWeight: '900',
    marginTop: 24,
  },
  areaGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 12,
  },
  areaCard: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 18,
    borderWidth: 1,
    minHeight: 86,
    padding: 14,
    width: '48%',
  },
  areaCardActive: {
    backgroundColor: '#13160B',
    borderColor: colors.gold,
  },
  pressed: {
    opacity: 0.75,
    transform: [{ scale: 0.98 }],
  },
  areaLabel: {
    color: colors.textMuted,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  areaLabelActive: {
    color: colors.gold,
  },
  areaTitle: {
    color: colors.ivory,
    fontSize: 20,
    fontWeight: '900',
    marginTop: 12,
  },
  areaTitleActive: {
    color: colors.gold,
  },
  cameraPanel: {
    backgroundColor: '#071010',
    borderColor: '#1E3733',
    borderRadius: 24,
    borderWidth: 1,
    marginTop: 20,
    overflow: 'hidden',
  },
  cameraViewport: {
    aspectRatio: 0.74,
    backgroundColor: '#050807',
    minHeight: 410,
    overflow: 'hidden',
  },
  cameraPlaceholder: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  focusFrame: {
    alignItems: 'center',
    borderColor: colors.gold,
    borderRadius: 28,
    borderWidth: 2,
    height: 154,
    justifyContent: 'center',
    width: 154,
  },
  focusDot: {
    backgroundColor: colors.gold,
    borderRadius: 8,
    height: 16,
    width: 16,
  },
  placeholderTitle: {
    color: colors.ivory,
    fontSize: 16,
    fontWeight: '800',
    lineHeight: 23,
    marginTop: 24,
    maxWidth: 260,
    textAlign: 'center',
  },
  scanOverlay: {
    backgroundColor: 'rgba(0, 0, 0, 0.62)',
    borderColor: 'rgba(255, 217, 0, 0.55)',
    borderRadius: 16,
    borderWidth: 1,
    left: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
    position: 'absolute',
    top: 16,
  },
  overlayLabel: {
    color: colors.gold,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  overlayTitle: {
    color: colors.ivory,
    fontSize: 17,
    fontWeight: '900',
    marginTop: 2,
  },
  overlayHint: {
    color: colors.success,
    fontSize: 11,
    fontWeight: '800',
    marginTop: 4,
  },
  analyzingOverlay: {
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    bottom: 0,
    justifyContent: 'center',
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  analyzingText: {
    color: colors.ivory,
    fontSize: 14,
    fontWeight: '800',
    marginTop: 12,
  },
  scanLine: {
    backgroundColor: 'rgba(66, 211, 155, 0.22)',
    height: 2,
    left: 0,
    position: 'absolute',
    right: 0,
    top: '52%',
  },
  cameraFooter: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 14,
    padding: 16,
  },
  statusBlock: {
    flex: 1,
  },
  statusLabel: {
    color: colors.gold,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.6,
    textTransform: 'uppercase',
  },
  statusText: {
    color: colors.textMuted,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 5,
  },
  cameraButton: {
    alignItems: 'center',
    backgroundColor: colors.gold,
    borderRadius: 16,
    justifyContent: 'center',
    minHeight: 52,
    paddingHorizontal: 18,
  },
  cameraButtonDisabled: {
    opacity: 0.45,
  },
  cameraButtonPressed: {
    opacity: 0.82,
    transform: [{ scale: 0.98 }],
  },
  cameraButtonText: {
    color: '#111111',
    fontSize: 13,
    fontWeight: '900',
  },
  analyzeBar: {
    borderTopColor: '#10201D',
    borderTopWidth: 1,
    paddingBottom: 16,
    paddingHorizontal: 16,
  },
  analyzeButton: {
    alignItems: 'center',
    backgroundColor: '#F5F0DF',
    borderRadius: 16,
    justifyContent: 'center',
    minHeight: 50,
  },
  analyzeButtonDisabled: {
    opacity: 0.42,
  },
  analyzeButtonPressed: {
    opacity: 0.84,
    transform: [{ scale: 0.99 }],
  },
  analyzeButtonText: {
    color: '#111111',
    fontSize: 13,
    fontWeight: '900',
  },
  recommendationPanel: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 22,
    borderWidth: 1,
    marginTop: 20,
    padding: 18,
  },
  detectedRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
  },
  detectedLabel: {
    color: colors.gold,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  detectedValue: {
    color: colors.ivory,
    fontSize: 15,
    fontWeight: '900',
    flex: 1,
  },
  guidance: {
    color: colors.textMuted,
    fontSize: 14,
    lineHeight: 22,
    marginTop: 10,
  },
  suggestionList: {
    gap: 12,
    marginTop: 16,
  },
  suggestionRow: {
    alignItems: 'flex-start',
    backgroundColor: '#101815',
    borderColor: '#26322D',
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: 'row',
    padding: 14,
  },
  toolDot: {
    backgroundColor: colors.gold,
    borderRadius: 4,
    height: 8,
    marginRight: 12,
    marginTop: 6,
    width: 8,
  },
  suggestionTextBlock: {
    flex: 1,
  },
  suggestionLabel: {
    color: colors.ivory,
    fontSize: 15,
    fontWeight: '900',
  },
  suggestionNote: {
    color: colors.textMuted,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 4,
  },
});

export default AugmentedRealityScreen;
