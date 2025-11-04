import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

const actions = [
  { key: 'back', icon: 'chevron-back', type: 'secondary' },
  { key: 'home', icon: 'home', type: 'primary' },
  { key: 'logout', icon: 'log-out-outline', type: 'secondary' },
];

export default function FooterToolbar() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();

  const handlePress = (key) => {
    switch (key) {
      case 'back':
        if (navigation.canGoBack()) {
          navigation.goBack();
        } else {
          navigation.navigate('Beranda');
        }
        break;
      case 'home':
        navigation.navigate('Beranda');
        break;
      case 'logout':
        navigation.navigate('Logout', { title: 'Logout' });
        break;
      default:
        break;
    }
  };

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom + 16 }]}>
      {actions.map(({ key, icon, type }) => (
        <TouchableOpacity
          key={key}
          style={[styles.button, type === 'primary' && styles.primaryButton]}
          activeOpacity={0.85}
          onPress={() => handlePress(key)}
        >
          <View style={[styles.iconWrapper, type === 'primary' && styles.primaryIconWrapper]}>
            <Ionicons
              name={icon}
              size={type === 'primary' ? 28 : 22}
              color={type === 'primary' ? '#ffffff' : '#1d9bf0'}
            />
          </View>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 14,
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 10,
  },
  button: {
    flex: 1,
    alignItems: 'center',
  },
  primaryButton: {
    flex: 1.2,
  },
  iconWrapper: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#e8f2ff',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 8,
  },
  primaryIconWrapper: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#1d9bf0',
    shadowColor: '#1d9bf0',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 12,
  },
});
