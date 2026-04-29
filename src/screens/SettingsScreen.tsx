import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Feather from 'react-native-vector-icons/Feather';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { PRIMARY_COLOR } from '../constants';

const SettingsScreen = ({ navigation }: any) => {
  const [pushEnabled, setPushEnabled] = useState(true);
  const [darkMode, setDarkMode] = useState(false);

  const handleClearCache = () => {
    Alert.alert(
      'Clear Cache',
      'This will clear all cached data. Your account and orders will not be affected.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Clear', onPress: () => Alert.alert('Done', 'Cache cleared successfully.') },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Feather name="arrow-left" size={22} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Settings</Text>
        <View style={styles.spacer} />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Preferences</Text>

          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <View style={styles.settingIcon}>
                <Feather name="bell" size={18} color={PRIMARY_COLOR} />
              </View>
              <View>
                <Text style={styles.settingLabel}>Push Notifications</Text>
                <Text style={styles.settingHint}>Order updates and offers</Text>
              </View>
            </View>
            <Switch
              value={pushEnabled}
              onValueChange={setPushEnabled}
              trackColor={{ false: '#D4CBE5', true: '#C4A9FF' }}
              thumbColor={pushEnabled ? PRIMARY_COLOR : '#F4F0FF'}
            />
          </View>

          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <View style={styles.settingIcon}>
                <Feather name="moon" size={18} color={PRIMARY_COLOR} />
              </View>
              <View>
                <Text style={styles.settingLabel}>Dark Mode</Text>
                <Text style={styles.settingHint}>Coming soon</Text>
              </View>
            </View>
            <Switch
              value={darkMode}
              onValueChange={setDarkMode}
              trackColor={{ false: '#D4CBE5', true: '#C4A9FF' }}
              thumbColor={darkMode ? PRIMARY_COLOR : '#F4F0FF'}
              disabled
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>General</Text>

          <TouchableOpacity style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <View style={styles.settingIcon}>
                <MaterialIcons name="language" size={18} color={PRIMARY_COLOR} />
              </View>
              <View>
                <Text style={styles.settingLabel}>Language</Text>
                <Text style={styles.settingHint}>English</Text>
              </View>
            </View>
            <Feather name="chevron-right" size={18} color="#B0A4C4" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingRow} onPress={handleClearCache}>
            <View style={styles.settingLeft}>
              <View style={styles.settingIcon}>
                <Feather name="trash" size={18} color="#E11D48" />
              </View>
              <View>
                <Text style={styles.settingLabel}>Clear Cache</Text>
                <Text style={styles.settingHint}>Free up storage space</Text>
              </View>
            </View>
            <Feather name="chevron-right" size={18} color="#B0A4C4" />
          </TouchableOpacity>
        </View>

        <View style={styles.versionCard}>
          <Text style={styles.versionTitle}>KaikariXpress</Text>
          <Text style={styles.versionText}>Version 2.0.0</Text>
          <Text style={styles.versionCopy}>© 2024 KaikariXpress. All rights reserved.</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  headerTitle: {
    color: '#111827',
    fontSize: 18,
    fontWeight: '800',
  },
  spacer: {
    width: 22,
  },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 32,
  },
  section: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 4,
    marginBottom: 16,
  },
  sectionTitle: {
    color: '#111827',
    fontSize: 14,
    fontWeight: '800',
    paddingHorizontal: 14,
    paddingTop: 14,
    paddingBottom: 8,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F0FF',
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  settingIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#F0FDF4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingLabel: {
    color: '#111827',
    fontSize: 14,
    fontWeight: '700',
  },
  settingHint: {
    color: '#8A80A1',
    fontSize: 12,
    marginTop: 2,
  },
  versionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
  },
  versionTitle: {
    color: PRIMARY_COLOR,
    fontSize: 18,
    fontWeight: '900',
    marginBottom: 4,
  },
  versionText: {
    color: '#6B617F',
    fontSize: 13,
    fontWeight: '600',
  },
  versionCopy: {
    color: '#A39AB7',
    fontSize: 11,
    marginTop: 8,
  },
});

export default SettingsScreen;
