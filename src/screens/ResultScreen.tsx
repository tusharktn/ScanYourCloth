import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  Image,
  Pressable,
  StyleSheet,
  Alert,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import Share, { Social } from 'react-native-share';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RouteProp } from '@react-navigation/native';

import { downloadImageToCache } from '../services/fileService';
import type { RootStackParamList } from '../types';

type NavProp = NativeStackNavigationProp<RootStackParamList, 'Result'>;
type RoutePropType = RouteProp<RootStackParamList, 'Result'>;

export default function ResultScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NavProp>();
  const { params } = useRoute<RoutePropType>();
  const { imageUrl, style } = params;

  const [localPath, setLocalPath] = useState('');
  const [downloading, setDownloading] = useState(true);

  useEffect(() => {
    if (imageUrl.startsWith('file://')) {
      setLocalPath(imageUrl.replace('file://', ''));
      setDownloading(false);
      return;
    }
    let cancelled = false;
    downloadImageToCache(imageUrl)
      .then(path => {
        if (!cancelled) {
          setLocalPath(path);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setLocalPath('');
        }
      })
      .finally(() => {
        if (!cancelled) {
          setDownloading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [imageUrl]);

  const shareToWhatsApp = useCallback(async () => {
    const url = localPath !== '' ? `file://${localPath}` : imageUrl;
    try {
      await Share.shareSingle({
        social: Social.Whatsapp,
        url,
        type: localPath !== '' ? 'image/jpeg' : 'text/plain',
        message: `Check out this ${style === 'saree' ? 'saree' : 'suit'} look!`,
      });
    } catch (err) {
      if ((err as { message?: string }).message !== 'User did not share') {
        Alert.alert('Could not open WhatsApp', 'Make sure WhatsApp is installed.');
      }
    }
  }, [localPath, imageUrl, style]);

  const shareToWhatsAppStory = useCallback(async () => {
    // Opens native share sheet — user taps WhatsApp then picks "My Status" inside the app
    const url = localPath !== '' ? `file://${localPath}` : imageUrl;
    try {
      await Share.open({
        url,
        type: localPath !== '' ? 'image/jpeg' : 'text/plain',
        message: 'Check out this look!',
        title: 'Share to WhatsApp Story',
      });
    } catch {
      // user dismissed
    }
  }, [localPath, imageUrl]);

  const shareOther = useCallback(async () => {
    const url = localPath !== '' ? `file://${localPath}` : imageUrl;
    try {
      await Share.open({
        url,
        type: localPath !== '' ? 'image/jpeg' : 'text/plain',
        message: `Check out this ${style === 'saree' ? 'saree' : 'suit'} look!`,
      });
    } catch {
      // user dismissed
    }
  }, [localPath, imageUrl, style]);

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom + 12 }]}>
      <View style={[styles.topBar, { paddingTop: insets.top + 8 }]}>
        <Pressable
          style={({ pressed }) => [styles.backBtn, pressed && styles.pressed]}
          onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>Back</Text>
        </Pressable>
        <Text style={styles.topTitle}>
          Your {style === 'saree' ? 'Saree' : 'Suit'} Look
        </Text>
        <View style={styles.backBtn} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}>
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: imageUrl }}
            style={styles.generatedImage}
            resizeMode="contain"
          />
          {downloading ? (
            <View style={styles.downloadBadge}>
              <ActivityIndicator size="small" color="#FFFFFF" />
            </View>
          ) : null}
        </View>

        <Text style={styles.shareTitle}>Share your look</Text>

        <Pressable
          style={({ pressed }) => [
            styles.shareBtn,
            styles.whatsappBtn,
            pressed && styles.pressed,
          ]}
          onPress={shareToWhatsApp}>
          <Text style={styles.shareBtnText}>Send via WhatsApp</Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            styles.shareBtn,
            styles.storyBtn,
            pressed && styles.pressed,
          ]}
          onPress={shareToWhatsAppStory}>
          <Text style={styles.shareBtnText}>Add to WhatsApp Story</Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            styles.shareBtn,
            styles.otherBtn,
            pressed && styles.pressed,
          ]}
          onPress={shareOther}>
          <Text style={styles.otherBtnText}>More Options</Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [styles.tryAgainBtn, pressed && styles.pressed]}
          onPress={() => navigation.goBack()}>
          <Text style={styles.tryAgainText}>Try Another Design</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 12,
    backgroundColor: '#FAFAFA',
  },
  backBtn: {
    width: 60,
  },
  backText: {
    fontSize: 16,
    color: '#7B1E3C',
    fontWeight: '600',
  },
  topTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#1A1A1A',
  },
  pressed: {
    opacity: 0.7,
    transform: [{ scale: 0.97 }],
  },
  scroll: {
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  imageContainer: {
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 28,
    backgroundColor: '#F0E8EC',
  },
  generatedImage: {
    width: '100%',
    aspectRatio: 3 / 4,
  },
  downloadBadge: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 16,
    padding: 8,
  },
  shareTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1A1A1A',
    marginBottom: 14,
  },
  shareBtn: {
    paddingVertical: 15,
    borderRadius: 14,
    alignItems: 'center',
    marginBottom: 10,
  },
  whatsappBtn: {
    backgroundColor: '#25D366',
  },
  storyBtn: {
    backgroundColor: '#128C7E',
  },
  otherBtn: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#CCCCCC',
  },
  shareBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  otherBtnText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#444444',
  },
  tryAgainBtn: {
    marginTop: 8,
    paddingVertical: 14,
    alignItems: 'center',
  },
  tryAgainText: {
    fontSize: 15,
    color: '#7B1E3C',
    fontWeight: '600',
  },
});
