import React from 'react';
import {
  Modal,
  View,
  Text,
  Pressable,
  StyleSheet,
  Image,
  Dimensions,
} from 'react-native';
import type { GarmentStyle } from '../types';

const { width } = Dimensions.get('window');

interface Props {
  visible: boolean;
  previewUri: string;
  onChoose: (style: GarmentStyle) => void;
  onCancel: () => void;
}

export default function StyleChoiceModal({
  visible,
  previewUri,
  onChoose,
  onCancel,
}: Props) {
  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <Text style={styles.title}>Choose Style</Text>
          <Text style={styles.subtitle}>
            How would you like to see this design?
          </Text>

          {previewUri !== '' ? (
            <Image source={{ uri: previewUri }} style={styles.preview} />
          ) : null}

          <View style={styles.row}>
            <Pressable
              style={({ pressed }) => [
                styles.styleCard,
                styles.sareeCard,
                pressed && styles.cardPressed,
              ]}
              onPress={() => onChoose('saree')}>
              <Text style={styles.cardLabel}>Saree</Text>
              <Text style={styles.cardHint}>Traditional drape</Text>
            </Pressable>

            <Pressable
              style={({ pressed }) => [
                styles.styleCard,
                styles.suitCard,
                pressed && styles.cardPressed,
              ]}
              onPress={() => onChoose('suit')}>
              <Text style={styles.cardLabel}>Suit</Text>
              <Text style={styles.cardHint}>Salwar kameez</Text>
            </Pressable>
          </View>

          <Pressable style={styles.cancelBtn} onPress={onCancel}>
            <Text style={styles.cancelText}>Cancel</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 36,
    alignItems: 'center',
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1A1A1A',
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 20,
  },
  preview: {
    width: width - 80,
    height: 180,
    borderRadius: 14,
    marginBottom: 24,
    resizeMode: 'cover',
  },
  row: {
    flexDirection: 'row',
    gap: 14,
    marginBottom: 20,
  },
  styleCard: {
    flex: 1,
    paddingVertical: 22,
    borderRadius: 16,
    alignItems: 'center',
  },
  sareeCard: {
    backgroundColor: '#7B1E3C',
  },
  suitCard: {
    backgroundColor: '#1E3C7B',
  },
  cardPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.97 }],
  },
  cardLabel: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  cardHint: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.75)',
  },
  cancelBtn: {
    paddingVertical: 12,
    paddingHorizontal: 32,
  },
  cancelText: {
    fontSize: 16,
    color: '#888888',
  },
});
