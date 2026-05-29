import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  Animated,
  StyleSheet,
  Modal,
} from 'react-native';
import type { GarmentStyle } from '../types';

const STEPS: Record<GarmentStyle, string[]> = {
  saree: [
    'Analyzing your fabric...',
    'Designing the drape...',
    'Placing the border...',
    'Dressing the model...',
    'Almost ready...',
  ],
  suit: [
    'Analyzing your fabric...',
    'Designing the cut...',
    'Adding the dupatta...',
    'Dressing the model...',
    'Almost ready...',
  ],
};

interface Props {
  visible: boolean;
  style: GarmentStyle;
}

export default function LoadingOverlay({ visible, style }: Props) {
  const [stepIndex, setStepIndex] = useState(0);
  const pulseAnim = useRef(new Animated.Value(0.4)).current;
  const loopRef = useRef<Animated.CompositeAnimation | null>(null);

  useEffect(() => {
    if (!visible) {
      setStepIndex(0);
      return;
    }

    loopRef.current = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 700,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0.4,
          duration: 700,
          useNativeDriver: true,
        }),
      ]),
    );
    loopRef.current.start();

    const interval = setInterval(() => {
      setStepIndex(prev => Math.min(prev + 1, STEPS[style].length - 1));
    }, 5000);

    return () => {
      loopRef.current?.stop();
      clearInterval(interval);
    };
  }, [visible, style, pulseAnim]);

  const steps = STEPS[style];

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.card}>
          <View style={styles.dotsRow}>
            <Animated.View style={[styles.dot, { opacity: pulseAnim, transform: [{ scale: pulseAnim }] }]} />
            <Animated.View style={[styles.dot, styles.dotMid, { opacity: pulseAnim, transform: [{ scale: pulseAnim }] }]} />
            <Animated.View style={[styles.dot, { opacity: pulseAnim, transform: [{ scale: pulseAnim }] }]} />
          </View>
          <Text style={styles.step}>{steps[stepIndex]}</Text>
          <Text style={styles.hint}>
            {'Generating your '}
            {style === 'saree' ? 'saree' : 'suit'}
            {' look'}
          </Text>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.65)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 36,
    alignItems: 'center',
    width: 280,
  },
  dotsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 24,
  },
  dot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#7B1E3C',
  },
  dotMid: {
    backgroundColor: '#C9A84C',
  },
  step: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A1A',
    textAlign: 'center',
    marginBottom: 8,
  },
  hint: {
    fontSize: 13,
    color: '#888888',
    textAlign: 'center',
  },
});
