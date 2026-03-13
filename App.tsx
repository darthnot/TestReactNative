/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import React, { useState } from 'react';
import {
  StatusBar,
  StyleSheet,
  useColorScheme,
  View,
  Button,
  Alert,
  Text,
  ActivityIndicator
} from 'react-native';
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { NewAppScreen } from '@react-native/new-app-screen';

// อย่าลืมแก้ชื่อ package ให้ตรงกับไลบรารีของคุณนะครับ
import {ConnectXMobileSdk} from 'connect-x-react-native-sdk';

function App() {
  const isDarkMode = useColorScheme() === 'dark';

  return (
    <SafeAreaProvider>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      <AppContent />
    </SafeAreaProvider>
  );
}

function AppContent() {
  const safeAreaInsets = useSafeAreaInsets();

  // 1. นำ State ของคุณมาใส่ตรงนี้
  const [unknownId, setUnknownId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // 2. นำฟังก์ชันของคุณมาใส่ตรงนี้
  const fetchUnknownId = async () => {
    try {
      setIsLoading(true);
      await ConnectXMobileSdk.cxTracking({
        cx_title: 'GetUnknownIdExample',
        cx_event: 'Get Unknown Id',
      });

      const id = await ConnectXMobileSdk.getUnknownId();
      setUnknownId(id);
    } catch (error) {
      Alert.alert('Error', `Failed to get Unknown ID: ${error}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={[styles.container, { paddingTop: safeAreaInsets.top }]}>

      {/* 3. เพิ่ม UI ของปุ่มไว้ด้านบนสุดของหน้าจอ */}
      <View style={styles.buttonContainer}>
        <Button
          title="Get Unknown ID"
          onPress={fetchUnknownId}
          disabled={isLoading}
        />

        {/* แสดง Loading หรือ ผลลัพธ์ ID */}
        {isLoading ? (
          <ActivityIndicator style={{ marginTop: 10 }} />
        ) : (
          <Text style={styles.resultText}>
            ID: {unknownId ? unknownId : 'No ID yet'}
          </Text>
        )}
      </View>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F3F4', // ใส่สีพื้นหลังนิดหน่อยให้ดูแยกส่วนกับปุ่ม
  },
  buttonContainer: {
    padding: 20,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderColor: '#E5E5E5',
    elevation: 2, // ใส่เงาเบาๆ สำหรับ Android
    shadowColor: '#000', // ใส่เงาเบาๆ สำหรับ iOS
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    zIndex: 1, // ดันให้อยู่บนสุด
  },
  resultText: {
    marginTop: 10,
    fontSize: 16,
    fontWeight: '600',
    color: '#333333',
  },
});

export default App;