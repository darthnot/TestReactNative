import React, { useState, useEffect } from 'react';
import {
  View,
  Button,
  StyleSheet,
  Text,
  Switch,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Alert,
  StatusBar,
  useColorScheme,
  ActivityIndicator,
} from 'react-native';
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';

// -------------------------------------------------------------
// นำเข้าไลบรารี SDK ของคุณ
// -------------------------------------------------------------
import ConnectXMobileSdk from 'connect-x-react-native-sdk';
import { ChatProvider, LiveChat } from 'connect-x-reactnative-livechat-sdk';

// Key สำหรับบันทึกข้อมูลลง AsyncStorage (สำหรับหน้า Chat)
const STORAGE_KEY = '@saved_external_users';

// -------------------------------------------------------------
// Component: Custom Header สำหรับหน้า Chat
// -------------------------------------------------------------
const CustomHeaderComponent = () => (
  <View
    style={{
      flexDirection: 'row',
      padding: 10,
      backgroundColor: 'green',
      height: 60,
      width: '100%',
      justifyContent: 'center',
      alignItems: 'center',
    }}
  >
    <Text style={{ fontSize: 18, fontWeight: 'bold', color: 'white' }}>Custom Header JAA!</Text>
    {/* ปุ่มปิด */}
    <TouchableOpacity
      onPress={() => LiveChat.hide()}
      style={{ position: 'absolute', right: 15, padding: 5 }}
    >
      <Text style={{ fontSize: 24, fontWeight: 'bold', color: 'white' }}>
        ✕
      </Text>
    </TouchableOpacity>
  </View>
);

// -------------------------------------------------------------
// Component หลักที่รวมเนื้อหาทั้งหมด
// -------------------------------------------------------------
const YourAppContent = () => {
  const safeAreaInsets = useSafeAreaInsets();

  // --- State สำหรับส่วน Get Unknown ID ---
  const [unknownId, setUnknownId] = useState<string | null>(null);
  const [isLoadingUnknownId, setIsLoadingUnknownId] = useState(false);

  // --- State สำหรับส่วน Live Chat ---
  const [useCustomHeader, setUseCustomHeader] = useState(false);
  const [channelId, setChannelId] = useState('9318254639');
  const [externalValueInput, setExternalValueInput] = useState('');
  const [savedUsers, setSavedUsers] = useState<string[]>([]);

  // โหลดข้อมูลผู้ใช้แชทเมื่อแอปเริ่มทำงาน
  useEffect(() => {
    const loadUsers = async () => {
      try {
        const jsonValue = await AsyncStorage.getItem(STORAGE_KEY);
        if (jsonValue != null) {
          setSavedUsers(JSON.parse(jsonValue));
        }
      } catch (e) {
        console.error('Failed to load chats from storage', e);
      }
    };
    loadUsers();
  }, []);

  // --- ฟังก์ชันสำหรับ Get Unknown ID ---
  const fetchUnknownId = async () => {
    try {
      setIsLoadingUnknownId(true);
      await ConnectXMobileSdk.cxTracking({
        cx_title: 'GetUnknownIdExample',
        cx_event: 'Get Unknown Id',
      });

      const id = await ConnectXMobileSdk.getUnknownId();
      setUnknownId(id);
    } catch (error) {
      Alert.alert('Error', `Failed to get Unknown ID: ${error}`);
    } finally {
      setIsLoadingUnknownId(false);
    }
  };

  // --- ฟังก์ชันสำหรับ Live Chat ---
  const toggleSwitch = () => setUseCustomHeader((previousState) => !previousState);

  const addUser = async () => {
    if (externalValueInput.trim() === '') {
      Alert.alert('Error', 'External Value cannot be empty.');
      return;
    }
    if (savedUsers.includes(externalValueInput)) {
      Alert.alert('Error', 'This Chat already exists.');
      return;
    }
    try {
      const newUsers = [...savedUsers, externalValueInput];
      setSavedUsers(newUsers);
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newUsers));
      setExternalValueInput('');
    } catch (e) {
      console.error('Failed to save chat', e);
    }
  };

  const deleteUser = (userToDelete: string) => {
    Alert.alert(
      'Delete Chat',
      `Are you sure you want to delete "${userToDelete}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'OK',
          onPress: async () => {
            try {
              const newUsers = savedUsers.filter((user) => user !== userToDelete);
              setSavedUsers(newUsers);
              await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newUsers));
            } catch (e) {
              console.error('Failed to delete Chat', e);
            }
          },
        },
      ]
    );
  };

  const openChat = (externalValue: string) => {
    LiveChat.show({
      token:
        'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VybmFtZSI6ImNvbm5lY3R4LmRldkBnbWFpbC5jb20iLCJ1c2VySWQiOiJuQ0VxVXhrcFJ3VmxxV1hSaWpBWSIsInN1YiI6Im5DRXFVeGtwUndWbHFXWFJpakFZIiwib3JnYW5pemVJZCI6IjAwMDBPcmdSQW5kRENvbm5lY3RYIiwic3RheUxvZ2luIjpmYWxzZSwiY3VzdG9tVG9rZW4iOiJleUpoYkdjaU9pSlNVekkxTmlJc0luUjVjQ0k2SWtwWFZDSjkuZXlKaGRXUWlPaUpvZEhSd2N6b3ZMMmxrWlc1MGFYUjVkRzl2Ykd0cGRDNW5iMjluYkdWaGNHbHpMbU52YlM5bmIyOW5iR1V1YVdSbGJuUnBkSGt1YVdSbGJuUnBkSGwwYjI5c2EybDBMbll4TGtsa1pXNTBhWFI1Vkc5dmJHdHBkQ0lzSW1saGRDSTZNVGN6TmpRNE9UZzFOeXdpWlhod0lqb3hOek0yTkRrek5EVTNMQ0pwYzNNaU9pSm1hWEpsWW1GelpTMWhaRzFwYm5Oa2F5MW5aek00TWtCamIyNXVaV04wTFhndGNISnZaSFZqZEdsdmJpNXBZVzB1WjNObGNuWnBZMlZoWTJOdmRXNTBMbU52YlNJc0luTjFZaUk2SW1acGNtVmlZWE5sTFdGa2JXbHVjMlJyTFdkbk16Z3lRR052Ym01bFkzUXRlQzF3Y205a2RXTjBhVzl1TG1saGJTNW5jMlZ5ZG1salpXRmpZMjkxYm5RdVkyOXRJaXdpZFdsa0lqb2lZMjl1Ym1WamRIZ3VaR1YyUUdkdFlXbHNMbU52YlNJc0ltTnNZV2x0Y3lJNmV5SnZjbWRKWkNJNklqQXdNREJQY21kU1FXNWtSRU52Ym01bFkzUllJbjE5LlN5b3hzZjRqUlh1RkxOM2laa2ZBSDlOdGJKRGpFd3EwdWpkV3d5ZHE1cnQ4a1JCTlZncFQwWjVSX3VpSENZWXFSVVlDeFJTZjlSWmlEd0JZR3padGR4dFEweXhPd05zTVhGYVludHhidTFmQXBKLVIySW5pOHRTdjJ4U2RrSmVIMml4aHR4ajY5R29zbV9CUWM3Q2FWOVpQX0VlZnlGUmk3UklRN1pNNTVfZG9RSnM5NnRWTDNsUXROemtZS3owMVBZbEhLeTB4YzFoXzZlS3V2UEJPQW9KX1RpdjRZTHM3VW5KbmpVNGpOUktLS29Ud2VUZk1qeU10ejc5SEo1d0loeDRsM3VuUGwzQzkxcFhYVFU1N2dnSGtvMUVMNEFLbUc2SjVaRERzd19GUUstajdlMVBQYkNSTkRsTUhVd0FaNGNNMGp0ZHpzc3M4ZUduTHBwZzBfZyIsImltYWdlIjoiaHR0cHM6Ly9maXJlYmFzZXN0b3JhZ2UuZ29vZ2xlYXBpcy5jb20vdjAvYi9jb25uZWN0LXgtcHJvZHVjdGlvbi5hcHBzcG90LmNvbS9vL1VzZXJzJTJGbkNFcVV4a3BSd1ZscVdYUmlqQVklMkZVc2Vyc19uQ0VxVXhrcFJ3VmxxV1hSaWpBWV8yOTIxODc2MDVfNDU2NjExMDA5ODAwMzIxXzMxNjkxNDIxMTEzNzM1NTkwMzlfbi5qcGVnP2FsdD1tZWRpYSZ0b2tlbj0zZWU4M2NkOC01OTdmLTQyZWQtOGQyNy04NDk2NzM1ZTQ4ZjkiLCJkaXNwbGF5TmFtZSI6IlN1cGVyIEFkbWluIPCfjoPwn5G7IiwiYXBwSWQiOiIxMjMxMjNhc2Rhc2Rhc2QiLCJpYXQiOjE3MzY0OTIwODEsImV4cCI6MzE3MjgwOTM0NDgxfQ.E_Bh36PXkJ61dLp31AX4vD91OYDl3R37FzS3qFFqMrI',
      orgId: '0000OrgRAndDConnectX',
      channelId: channelId,
      externalValue: externalValue,
      customHeader: useCustomHeader ? <CustomHeaderComponent /> : undefined,
    });
  };

  return (
    <ScrollView contentContainerStyle={[styles.container, { paddingTop: safeAreaInsets.top + 20 }]}>

      {/* ========================================================= */}
      {/* ส่วนที่ 1: Get Unknown ID (จากโค้ดเดิมของคุณ) */}
      {/* ========================================================= */}
      <View style={styles.sectionBox}>
        <Text style={styles.title}>SDK Tracking</Text>
        <Button
          title="Get Unknown ID"
          onPress={fetchUnknownId}
          disabled={isLoadingUnknownId}
        />
        {isLoadingUnknownId ? (
          <ActivityIndicator style={{ marginTop: 10 }} />
        ) : (
          <Text style={styles.resultText}>
            ID: {unknownId ? unknownId : 'No ID yet'}
          </Text>
        )}
      </View>

      <View style={styles.separator} />

      {/* ========================================================= */}
      {/* ส่วนที่ 2: Live Chat Example (จากโค้ดใหม่ของคุณ) */}
      {/* ========================================================= */}
      <Text style={styles.mainTitle}>Live Chat Setup</Text>

      {/* ส่วนตั้งค่า Channel และ Header */}
      <View style={styles.sectionBox}>
        <View style={styles.inputContainer}>
          <Text style={styles.label}>Channel ID</Text>
          <TextInput
            style={styles.input}
            value={channelId}
            onChangeText={setChannelId}
            placeholder="Enter Channel ID"
            keyboardType="numeric"
          />
        </View>
        <View style={styles.switchContainer}>
          <Text style={styles.label}>Use Custom Header?</Text>
          <Switch
            trackColor={{ false: '#767577', true: '#81b0ff' }}
            thumbColor={useCustomHeader ? '#f5dd4b' : '#f4f3f4'}
            ios_backgroundColor="#3e3e3e"
            onValueChange={toggleSwitch}
            value={useCustomHeader}
          />
        </View>
      </View>

      {/* ส่วนเพิ่มผู้ใช้ */}
      <View style={styles.sectionBox}>
        <Text style={styles.title}>
          Add New Chat <Text style={{ fontSize: 12, fontWeight: 'normal' }}>(External Value)</Text>
        </Text>
        <TextInput
          style={styles.input}
          value={externalValueInput}
          onChangeText={setExternalValueInput}
          placeholder="Enter External Value"
        />
        <Button title="Add Chat" onPress={addUser} />
      </View>

      {/* ส่วนแสดงรายชื่อแชทที่บันทึกไว้ */}
      <View style={styles.userListContainer}>
        <Text style={[styles.title, { marginBottom: 10 }]}>Saved Chats</Text>
        {savedUsers.length === 0 ? (
          <Text style={styles.noUsersText}>No chats saved yet.</Text>
        ) : (
          savedUsers.map((user) => (
            <View key={user} style={styles.userRow}>
              <View style={styles.chatButton}>
                <Button
                  title={`Chat with ${user}`}
                  onPress={() => openChat(user)}
                />
              </View>
              <TouchableOpacity
                style={styles.deleteButton}
                onPress={() => deleteUser(user)}
              >
                <Text style={styles.deleteButtonText}>Delete</Text>
              </TouchableOpacity>
            </View>
          ))
        )}
      </View>

      {/* เผื่อที่ว่างด้านล่างให้เลื่อนได้สุด */}
      <View style={{ height: 40 }} />
    </ScrollView>
  );
};

// -------------------------------------------------------------
// Component ราก (Root) ของแอป
// -------------------------------------------------------------
const App = () => {
  const isDarkMode = useColorScheme() === 'dark';

  return (
    <SafeAreaProvider>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      {/* ต้องครอบแอปทั้งหมดด้วย ChatProvider ตามเอกสารของ LiveChat */}
      <ChatProvider>
        <YourAppContent />
      </ChatProvider>
    </SafeAreaProvider>
  );
};

// -------------------------------------------------------------
// Styles
// -------------------------------------------------------------
const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    paddingHorizontal: 15,
  },
  mainTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#444',
  },
  sectionBox: {
    width: '100%',
    padding: 15,
    backgroundColor: 'white',
    borderRadius: 10,
    marginBottom: 20,
    elevation: 3, // Shadow for Android
    shadowColor: '#000', // Shadow for iOS
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  inputContainer: {
    width: '100%',
    marginBottom: 15,
  },
  label: {
    fontSize: 16,
    marginBottom: 5,
    color: '#555',
    fontWeight: '500',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 10,
    borderRadius: 8,
    fontSize: 16,
    backgroundColor: '#fafafa',
    marginBottom: 10,
  },
  switchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },
  separator: {
    height: 1,
    width: '80%',
    backgroundColor: '#dcdcdc',
    marginVertical: 10,
    marginBottom: 25,
  },
  resultText: {
    marginTop: 10,
    fontSize: 16,
    fontWeight: '600',
    color: '#007AFF', // สีฟ้าแบบ iOS
    textAlign: 'center',
  },
  userListContainer: {
    width: '100%',
  },
  noUsersText: {
    textAlign: 'center',
    color: '#888',
    fontStyle: 'italic',
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'white',
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#eee',
  },
  chatButton: {
    flex: 1,
  },
  deleteButton: {
    marginLeft: 15,
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#ff3b30',
    borderRadius: 6,
  },
  deleteButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
});

export default App;