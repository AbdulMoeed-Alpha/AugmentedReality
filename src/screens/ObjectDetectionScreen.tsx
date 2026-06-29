import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Image,
  InteractionManager,
  Linking,
  PanResponder,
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
import {
  useObjectDetection,
  type ObjectDetectionOptions,
} from 'react-native-vision-camera-object-detection';
import { useImageLabeler } from 'react-native-vision-camera-image-labeler';
import { Worklets } from 'react-native-worklets-core';
import { SafeAreaView } from 'react-native-safe-area-context';

import ScreenHeader from '../components/ScreenHeader';
import { colors } from '../theme/colors';

type ObjectDetectionScreenProps = {
  onBack: () => void;
};

type CapturedPayloadItem = {
  capturedAt: string;
  confidence: string;
  id: string;
  label: string;
  uri: string;
};

type DetectionBounds = {
  bottom?: number;
  height?: number;
  left?: number;
  right?: number;
  top?: number;
  width?: number;
};

type DetectionLabel = {
  confidence?: number;
  text?: string;
};

type DetectionResult = {
  bounds?: DetectionBounds;
  labels?: DetectionLabel[];
  trackingId?: number;
};

type ImageLabelResult = {
  confidence?: number;
  label?: string;
};

type PayloadItemProps = {
  item: CapturedPayloadItem;
  onDelete: (id: string) => void;
};

const SWIPE_ACTION_WIDTH = 96;

const detectionOptions = ({
  captureMode: 'stream',
  classifyObjects: true,
  detectionType: 'multiple',
  mode: 'stream',
} as unknown) as ObjectDetectionOptions & Record<string, unknown>;

const genericLabels = new Set(['goods', 'product', 'tableware']);

function getObjectDetectionLabel(detection?: DetectionResult) {
  const label = detection?.labels?.[0];
  if (!label?.text) {
    return 'Object detected';
  }

  return label.text;
}

function titleCase(value: string) {
  return value
    .split(/\s+/)
    .filter(Boolean)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

function getBestImageLabel(labels: ImageLabelResult[]) {
  const sortedLabels = [...labels].sort(
    (a, b) => (b.confidence ?? 0) - (a.confidence ?? 0),
  );
  const normalized = sortedLabels.map(label => label.label?.toLowerCase() ?? '');
  const hasLabel = (label: string) => normalized.includes(label);

  if (
    (hasLabel('juice') || hasLabel('drink') || hasLabel('water')) &&
    (hasLabel('tableware') || hasLabel('product') || hasLabel('plastic'))
  ) {
    const confidence =
      sortedLabels.find(label => label.label?.toLowerCase() === 'juice')
        ?.confidence ?? sortedLabels[0]?.confidence;

    return { confidence, label: 'Bottle' };
  }

  return sortedLabels.find(label => {
    const name = label.label?.toLowerCase();
    return Boolean(name && !genericLabels.has(name));
  }) ?? sortedLabels[0];
}

function getTopLabel(labels: ImageLabelResult[], detection?: DetectionResult) {
  const bestLabel = getBestImageLabel(labels);
  if (bestLabel?.label) {
    return titleCase(bestLabel.label);
  }

  return getObjectDetectionLabel(detection);
}

function formatConfidence(labels: ImageLabelResult[], detection?: DetectionResult) {
  const bestLabel = getBestImageLabel(labels);
  if (typeof bestLabel?.confidence === 'number') {
    return `${Math.round(bestLabel.confidence * 100)}% match`;
  }

  const confidence = detection?.labels?.[0]?.confidence;
  if (typeof confidence !== 'number') {
    return 'Analyzing';
  }

  return `${Math.round(confidence * 100)}% match`;
}

function parseImageLabels(value: unknown): ImageLabelResult[] {
  if (Array.isArray(value)) {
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

  if (typeof value === 'string') {
    try {
      return parseImageLabels(JSON.parse(value));
    } catch {
      return [];
    }
  }

  return [];
}

function parseDetections(value: unknown): DetectionResult[] {
  if (Array.isArray(value)) {
    return value as DetectionResult[];
  }

  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  return [];
}

function PayloadItem({ item, onDelete }: PayloadItemProps) {
  const translateX = useRef(new Animated.Value(0)).current;
  const [isOpen, setIsOpen] = useState(false);

  const settleRow = (open: boolean) => {
    Animated.spring(translateX, {
      damping: 18,
      stiffness: 190,
      toValue: open ? -SWIPE_ACTION_WIDTH : 0,
      useNativeDriver: true,
    }).start(() => setIsOpen(open));
  };

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, gesture) =>
          Math.abs(gesture.dx) > 12 &&
          Math.abs(gesture.dx) > Math.abs(gesture.dy),
        onPanResponderMove: (_, gesture) => {
          const startOffset = isOpen ? -SWIPE_ACTION_WIDTH : 0;
          const nextX = Math.max(
            -SWIPE_ACTION_WIDTH,
            Math.min(0, startOffset + gesture.dx),
          );
          translateX.setValue(nextX);
        },
        onPanResponderRelease: (_, gesture) => {
          const shouldOpen = isOpen
            ? gesture.dx < 36
            : gesture.dx < -SWIPE_ACTION_WIDTH / 2;
          settleRow(shouldOpen);
        },
        onPanResponderTerminate: () => settleRow(isOpen),
      }),
    [isOpen, translateX],
  );

  return (
    <View style={styles.payloadSwipeShell}>
      <Pressable
        accessibilityRole="button"
        onPress={() => onDelete(item.id)}
        style={styles.deleteAction}
      >
        <Text style={styles.deleteActionText}>Delete</Text>
      </Pressable>

      <Animated.View
        style={[
          styles.payloadItem,
          { transform: [{ translateX }] },
        ]}
        {...panResponder.panHandlers}
      >
        <Image source={{ uri: item.uri }} style={styles.payloadImage} />
        <View style={styles.payloadMeta}>
          <Text style={styles.payloadName}>{item.label}</Text>
          <Text style={styles.payloadConfidence}>{item.confidence}</Text>
          <Text style={styles.payloadTime}>
            {new Date(item.capturedAt).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </Text>
        </View>
      </Animated.View>
    </View>
  );
}

function ObjectDetectionScreen({ onBack }: ObjectDetectionScreenProps) {
  const [isScanning, setIsScanning] = useState(false);
  const [isCameraReady, setIsCameraReady] = useState(false);
  const [detections, setDetections] = useState<DetectionResult[]>([]);
  const [imageLabels, setImageLabels] = useState<ImageLabelResult[]>([]);
  const [capturePayload, setCapturePayload] = useState<CapturedPayloadItem[]>(
    [],
  );
  const cameraRef = useRef<Camera>(null);
  const scrollViewRef = useRef<ScrollView>(null);
  const isScanningRef = useRef(false);
  const [status, setStatus] = useState(
    'Open the camera and point at a bottle, phone, bag, cable, or another object.',
  );

  const device = useCameraDevice('back');
  const { hasPermission, requestPermission } = useCameraPermission();
  const { detectObjects } = useObjectDetection(detectionOptions);
  const { scanImage } = useImageLabeler({ minConfidence: 0.3 });

  useEffect(() => {
    isScanningRef.current = isScanning;
  }, [isScanning]);

  const runDetectionUpdate = useMemo(
    () => {
      const updateDetections = (
        rawDetections: unknown,
        rawLabels: unknown,
      ) => {
        if (!isScanningRef.current) {
          return;
        }

        const nextDetections = parseDetections(rawDetections);
        const nextLabels = parseImageLabels(rawLabels);
        const nextBestLabel = getBestImageLabel(nextLabels);
        setDetections(nextDetections);
        setImageLabels(nextLabels);

        if (nextBestLabel?.label) {
          setStatus(
            `Seeing ${titleCase(nextBestLabel.label)} in the camera.`,
          );
        } else if (nextDetections.length > 0) {
          setStatus(
            'Object shape found. Hold steady for a clearer name label.',
          );
        } else {
          setStatus('Move closer and keep the object inside the frame.');
        }
      };

      return Worklets.createRunOnJS(updateDetections);
    },
    [],
  );

  const frameProcessor = useFrameProcessor(
    (frame: Frame) => {
      'worklet';
      const detected = detectObjects(frame);
      const labels = scanImage(frame);
      runDetectionUpdate(detected, labels);
    },
    [detectObjects, runDetectionUpdate, scanImage],
  );

  const visibleDetections = isScanning ? detections : [];
  const visibleImageLabels = isScanning ? imageLabels : [];
  const primaryDetection = visibleDetections[0];
  const primaryLabel = getTopLabel(visibleImageLabels, primaryDetection);
  const confidence = formatConfidence(visibleImageLabels, primaryDetection);
  const hasResult = visibleImageLabels.length > 0 || visibleDetections.length > 0;
  const canCapture = isScanning && isCameraReady && hasResult;

  const startScanner = async () => {
    if (!hasPermission) {
      const granted = await requestPermission();
      if (!granted) {
        setStatus('Camera permission was not granted.');
        Alert.alert(
          'Camera permission needed',
          'Enable camera access in Settings to use live object detection.',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Open Settings', onPress: Linking.openSettings },
          ],
        );
        return;
      }
    }

    isScanningRef.current = true;
    setDetections([]);
    setImageLabels([]);
    setIsScanning(true);
    setStatus('Live detector is starting.');
  };

  const stopScanner = () => {
    isScanningRef.current = false;
    setIsScanning(false);
    setIsCameraReady(false);
    setDetections([]);
    setImageLabels([]);
    setStatus('Live detector paused.');
  };

  const captureCurrentObject = async () => {
    if (!canCapture || !cameraRef.current) {
      setStatus('Wait until the camera has a clear label before capturing.');
      return;
    }

    try {
      const photo = await cameraRef.current.takePhoto({
        enableShutterSound: false,
        flash: 'off',
      });
      const imageUri = photo.path.startsWith('file://')
        ? photo.path
        : `file://${photo.path}`;
      const payloadItem: CapturedPayloadItem = {
        capturedAt: new Date().toISOString(),
        confidence,
        id: `${Date.now()}-${primaryLabel}`,
        label: primaryLabel,
        uri: imageUri,
      };

      setCapturePayload(previousPayload => [
        payloadItem,
        ...previousPayload,
      ]);
      isScanningRef.current = false;
      setIsScanning(false);
      setIsCameraReady(false);
      setDetections([]);
      setImageLabels([]);
      setStatus(`${primaryLabel} captured. Camera closed and payload updated.`);
      InteractionManager.runAfterInteractions(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Unable to capture the current object.';
      setStatus(message);
      Alert.alert('Capture failed', message);
    }
  };

  const deletePayloadItem = (id: string) => {
    setCapturePayload(previousPayload =>
      previousPayload.filter(item => item.id !== id),
    );
    setStatus('Capture deleted from this session payload.');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        ref={scrollViewRef}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <ScreenHeader
          eyebrow="REAL-TIME ML"
          onBack={onBack}
          title="Object Detector"
        />

        <View style={styles.cameraShell}>
          <View style={styles.cameraView}>
            {isScanning && hasPermission && device ? (
              <Camera
                ref={cameraRef}
                device={device}
                enableZoomGesture
                frameProcessor={frameProcessor}
                isActive={isScanning}
                onError={error => {
                  setStatus(error.message);
                  Alert.alert('Camera error', error.message);
                }}
                onInitialized={() => {
                  setIsCameraReady(true);
                  setStatus('Camera ready. Move across real objects.');
                }}
                pixelFormat="yuv"
                photo
                style={StyleSheet.absoluteFill}
              />
            ) : (
              <View style={styles.placeholder}>
                <View style={styles.scanBox}>
                  <View style={styles.scanDot} />
                </View>
                <Text style={styles.placeholderTitle}>
                  {device
                    ? 'Point the camera at an object to identify it live.'
                    : 'No back camera was found on this device.'}
                </Text>
              </View>
            )}

            <View style={styles.resultCard}>
              <Text style={styles.resultLabel}>
                {visibleImageLabels.length > 0
                  ? 'Identified object'
                  : visibleDetections.length > 0
                    ? 'Object found'
                    : 'Waiting'}
              </Text>
              <Text style={styles.resultTitle}>
                {hasResult ? primaryLabel : 'No object yet'}
              </Text>
              <Text style={styles.resultMeta}>
                {hasResult
                  ? confidence
                  : isCameraReady
                    ? 'Move closer to a clear object'
                    : 'Camera not live'}
              </Text>
            </View>

            {hasResult ? (
              <View
                key={primaryLabel}
                pointerEvents="none"
                style={styles.detectionBadge}
              >
                <Text style={styles.detectionBadgeText}>
                  {primaryLabel}
                </Text>
              </View>
            ) : null}
          </View>

          <View style={styles.controlBar}>
            <View style={styles.statusBlock}>
              <Text style={styles.statusLabel}>Live status</Text>
              <Text style={styles.statusText}>{status}</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              disabled={!device}
              onPress={isScanning ? stopScanner : startScanner}
              style={({ pressed }) => [
                styles.scanButton,
                !device && styles.scanButtonDisabled,
                pressed && styles.scanButtonPressed,
              ]}
            >
              <Text style={styles.scanButtonText}>
                {isScanning ? 'Pause' : 'Open Camera'}
              </Text>
            </Pressable>
          </View>

          <View style={styles.captureBar}>
            <Pressable
              accessibilityRole="button"
              disabled={!canCapture}
              onPress={captureCurrentObject}
              style={({ pressed }) => [
                styles.captureButton,
                !canCapture && styles.captureButtonDisabled,
                pressed && styles.captureButtonPressed,
              ]}
            >
              <Text style={styles.captureButtonText}>Capture to Payload</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.infoPanel}>
          <Text style={styles.infoTitle}>How to test</Text>
          <Text style={styles.infoText}>
            Put one object clearly in frame. Good light and plain background
            improve labels for bottles, phones, bags, cables, and chargers.
          </Text>
        </View>

        <View style={styles.payloadPanel}>
          <View style={styles.payloadHeader}>
            <View>
              <Text style={styles.payloadEyebrow}>Session payload</Text>
              <Text style={styles.payloadTitle}>Captured objects</Text>
            </View>
            <Text style={styles.payloadCount}>{capturePayload.length}</Text>
          </View>

          {capturePayload.length > 0 ? (
            capturePayload.map(item => (
              <PayloadItem
                key={item.id}
                item={item}
                onDelete={deletePayloadItem}
              />
            ))
          ) : (
            <Text style={styles.emptyPayload}>
              Captures from this app session will appear here.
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
    paddingBottom: 32,
    paddingHorizontal: 22,
  },
  cameraShell: {
    backgroundColor: '#071010',
    borderColor: '#1E3733',
    borderRadius: 24,
    borderWidth: 1,
    marginTop: 18,
    overflow: 'hidden',
  },
  cameraView: {
    aspectRatio: 0.68,
    backgroundColor: '#050807',
    minHeight: 460,
    overflow: 'hidden',
  },
  placeholder: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  scanBox: {
    alignItems: 'center',
    borderColor: colors.gold,
    borderRadius: 32,
    borderWidth: 2,
    height: 180,
    justifyContent: 'center',
    width: 180,
  },
  scanDot: {
    backgroundColor: colors.gold,
    borderRadius: 10,
    height: 20,
    width: 20,
  },
  placeholderTitle: {
    color: colors.ivory,
    fontSize: 16,
    fontWeight: '800',
    lineHeight: 23,
    marginTop: 24,
    maxWidth: 270,
    textAlign: 'center',
  },
  resultCard: {
    backgroundColor: 'rgba(0, 0, 0, 0.72)',
    borderColor: 'rgba(255, 217, 0, 0.6)',
    borderRadius: 18,
    borderWidth: 1,
    left: 16,
    padding: 14,
    position: 'absolute',
    right: 16,
    top: 16,
  },
  resultLabel: {
    color: colors.gold,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.6,
    textTransform: 'uppercase',
  },
  resultTitle: {
    color: colors.ivory,
    fontSize: 26,
    fontWeight: '900',
    marginTop: 5,
  },
  resultMeta: {
    color: colors.success,
    fontSize: 13,
    fontWeight: '800',
    marginTop: 4,
  },
  detectionBadge: {
    backgroundColor: 'rgba(255, 217, 0, 0.92)',
    borderColor: 'rgba(0, 0, 0, 0.45)',
    borderRadius: 16,
    borderWidth: 1,
    left: '42%',
    maxWidth: 150,
    paddingHorizontal: 12,
    paddingVertical: 8,
    position: 'absolute',
    top: '54%',
  },
  detectionBadgeText: {
    color: '#111111',
    fontSize: 12,
    fontWeight: '900',
  },
  controlBar: {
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
  scanButton: {
    alignItems: 'center',
    backgroundColor: colors.gold,
    borderRadius: 16,
    justifyContent: 'center',
    minHeight: 52,
    paddingHorizontal: 18,
  },
  scanButtonDisabled: {
    opacity: 0.45,
  },
  scanButtonPressed: {
    opacity: 0.82,
    transform: [{ scale: 0.98 }],
  },
  scanButtonText: {
    color: '#111111',
    fontSize: 13,
    fontWeight: '900',
  },
  captureBar: {
    borderTopColor: '#10201D',
    borderTopWidth: 1,
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  captureButton: {
    alignItems: 'center',
    backgroundColor: '#F5F0DF',
    borderRadius: 16,
    justifyContent: 'center',
    minHeight: 50,
  },
  captureButtonDisabled: {
    opacity: 0.42,
  },
  captureButtonPressed: {
    opacity: 0.84,
    transform: [{ scale: 0.99 }],
  },
  captureButtonText: {
    color: '#111111',
    fontSize: 13,
    fontWeight: '900',
  },
  infoPanel: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 20,
    borderWidth: 1,
    marginTop: 18,
    padding: 18,
  },
  infoTitle: {
    color: colors.ivory,
    fontSize: 17,
    fontWeight: '900',
  },
  infoText: {
    color: colors.textMuted,
    fontSize: 14,
    lineHeight: 22,
    marginTop: 8,
  },
  payloadPanel: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 20,
    borderWidth: 1,
    marginTop: 18,
    padding: 18,
  },
  payloadHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  payloadEyebrow: {
    color: colors.gold,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.6,
    textTransform: 'uppercase',
  },
  payloadTitle: {
    color: colors.ivory,
    fontSize: 18,
    fontWeight: '900',
    marginTop: 4,
  },
  payloadCount: {
    color: colors.gold,
    fontSize: 24,
    fontWeight: '900',
  },
  payloadSwipeShell: {
    backgroundColor: '#7A1515',
    borderRadius: 16,
    marginTop: 14,
    overflow: 'hidden',
  },
  deleteAction: {
    alignItems: 'center',
    bottom: 0,
    justifyContent: 'center',
    position: 'absolute',
    right: 0,
    top: 0,
    width: SWIPE_ACTION_WIDTH,
  },
  deleteActionText: {
    color: colors.ivory,
    fontSize: 13,
    fontWeight: '900',
  },
  payloadItem: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: '#1E241C',
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: 'row',
    overflow: 'hidden',
  },
  payloadImage: {
    backgroundColor: '#050807',
    height: 84,
    width: 84,
  },
  payloadMeta: {
    flex: 1,
    paddingHorizontal: 14,
  },
  payloadName: {
    color: colors.ivory,
    fontSize: 16,
    fontWeight: '900',
  },
  payloadConfidence: {
    color: colors.success,
    fontSize: 12,
    fontWeight: '800',
    marginTop: 4,
  },
  payloadTime: {
    color: colors.textMuted,
    fontSize: 12,
    marginTop: 4,
  },
  emptyPayload: {
    color: colors.textMuted,
    fontSize: 14,
    lineHeight: 21,
    marginTop: 14,
  },
});

export default ObjectDetectionScreen;
