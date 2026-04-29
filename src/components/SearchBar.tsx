import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';

type SearchBarProps = {
  placeholder?: string;
  onPress?: () => void;
  editable?: boolean;
};

export const SearchBar = ({
  placeholder = 'Search for fresh fruits, veggies...',
  onPress,
}: SearchBarProps) => {
  return (
    <TouchableOpacity style={styles.container} activeOpacity={0.8} onPress={onPress}>
      <View style={styles.searchBox}>
        <Feather name="search" size={18} color="#9CA3AF" />
        <Text style={styles.placeholder} numberOfLines={1}>
          {placeholder}
        </Text>
        <View style={styles.micButton}>
          <Feather name="mic" size={15} color="#9CA3AF" />
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingBottom: 10,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingHorizontal: 14,
    height: 52,
  },
  placeholder: {
    flex: 1,
    marginLeft: 10,
    fontSize: 14,
    color: '#9CA3AF',
  },
  micButton: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: '#F7F3FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
