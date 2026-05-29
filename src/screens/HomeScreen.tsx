import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Alert,
  StatusBar,
  PermissionsAndroid,
  Platform,
} from 'react-native';
import {
  launchCamera,
  launchImageLibrary,
} from 'react-native-image-picker';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import StyleChoiceModal from '../components/StyleChoiceModal';
import LoadingOverlay from '../components/LoadingOverlay';
import { generateOutfitImage } from '../services/geminiService';
import type { GarmentStyle, RootStackParamList } from '../types';

type NavProp = NativeStackNavigationProp<RootStackParamList, 'Home'>;

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NavProp>();

  const [capturedBase64, setCapturedBase64] = useState('');
  const [capturedUri, setCapturedUri] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingStyle, setLoadingStyle] = useState<GarmentStyle>('saree');

  const handleImageResult = useCallback(
    (base64: string, uri: string) => {
      setCapturedBase64(base64);
      setCapturedUri(uri);
      setModalVisible(true);
    },
    [],
  );

  const onTakePhoto = useCallback(async () => {
    if (Platform.OS === 'android') {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.CAMERA,
        {
          title: 'Camera Permission',
          message: 'ScanYourCloth needs camera access to photograph fabric.',
          buttonPositive: 'OK',
        },
      );
      if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
        Alert.alert(
          'Permission needed',
          'Enable Camera permission in Settings to take photos.',
        );
        return;
      }
    }
    const result = await launchCamera({
      mediaType: 'photo',
      includeBase64: true,
      maxWidth: 1024,
      maxHeight: 1024,
      quality: 0.8,
    });
    if (result.didCancel || !result.assets?.[0]) {
      return;
    }
    const asset = result.assets[0];
    if (!asset.base64 || !asset.uri) {
      return;
    }
    handleImageResult(asset.base64, asset.uri);
  }, [handleImageResult]);

  const onChooseGallery = useCallback(async () => {
    const result = await launchImageLibrary({
      mediaType: 'photo',
      includeBase64: true,
      maxWidth: 1024,
      maxHeight: 1024,
      quality: 0.8,
    });
    if (result.didCancel || !result.assets?.[0]) {
      return;
    }
    const asset = result.assets[0];
    if (!asset.base64 || !asset.uri) {
      return;
    }
    handleImageResult(asset.base64, asset.uri);
  }, [handleImageResult]);

  const onStyleChosen = useCallback(
    async (style: GarmentStyle) => {
      setModalVisible(false);
      setLoadingStyle(style);
      setLoading(true);

      try {
        const imageUrl = await generateOutfitImage(capturedBase64, style);
        navigation.navigate('Result', { imageUrl, style });
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Something went wrong';
        Alert.alert('Generation Failed', message);
      } finally {
        setLoading(false);
      }
    },
    [capturedBase64, navigation],
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar barStyle="dark-content" backgroundColor="#FAFAFA" />

      <View style={styles.header}>
        <Text style={styles.appName}>ScanYourCloth</Text>
        <Text style={styles.tagline}>
          Photograph any fabric — see it as a fashion look
        </Text>
      </View>

      <View style={styles.hero}>
        <View style={styles.fabricPreviewPlaceholder}>
          <Text style={styles.placeholderIcon}>{'🧵'}</Text>
          <Text style={styles.placeholderText}>
            Scan a fabric or design
          </Text>
        </View>
      </View>

      <View style={[styles.actions, { paddingBottom: insets.bottom + 24 }]}>
        <Pressable
          style={({ pressed }) => [
            styles.primaryBtn,
            pressed && styles.btnPressed,
          ]}
          onPress={onTakePhoto}>
          <Text style={styles.primaryBtnText}>Take Photo</Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            styles.secondaryBtn,
            pressed && styles.btnPressed,
          ]}
          onPress={onChooseGallery}>
          <Text style={styles.secondaryBtnText}>Choose from Gallery</Text>
        </Pressable>
      </View>

      <StyleChoiceModal
        visible={modalVisible}
        previewUri={capturedUri}
        onChoose={onStyleChosen}
        onCancel={() => setModalVisible(false)}
      />

      <LoadingOverlay visible={loading} style={loadingStyle} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 12,
  },
  appName: {
    fontSize: 28,
    fontWeight: '800',
    color: '#7B1E3C',
    letterSpacing: -0.5,
  },
  tagline: {
    fontSize: 14,
    color: '#666666',
    marginTop: 4,
  },
  hero: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  fabricPreviewPlaceholder: {
    width: '100%',
    aspectRatio: 1,
    backgroundColor: '#F0E8EC',
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#D4A0B0',
    borderStyle: 'dashed',
  },
  placeholderIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  placeholderText: {
    fontSize: 16,
    color: '#7B1E3C',
    fontWeight: '500',
  },
  actions: {
    paddingHorizontal: 24,
    gap: 12,
  },
  primaryBtn: {
    backgroundColor: '#7B1E3C',
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
  },
  primaryBtnText: {
    fontSize: 17,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  secondaryBtn: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#7B1E3C',
  },
  secondaryBtnText: {
    fontSize: 17,
    fontWeight: '600',
    color: '#7B1E3C',
  },
  btnPressed: {
    opacity: 0.75,
    transform: [{ scale: 0.98 }],
  },
});
