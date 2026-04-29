import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { ACCENT_COLOR } from '../constants';

type SectionHeaderProps = {
  title: string;
  actionText?: string;
  onAction?: () => void;
};

export const SectionHeader = ({ title, actionText = 'See All', onAction }: SectionHeaderProps) => (
  <View style={styles.container}>
    <Text style={styles.title}>{title}</Text>
    {onAction && (
      <TouchableOpacity onPress={onAction} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
        <Text style={styles.action}>{actionText}</Text>
      </TouchableOpacity>
    )}
  </View>
);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginBottom: 10,
  },
  title: {
    color: '#21192F',
    fontSize: 17,
    fontWeight: '800',
  },
  action: {
    color: ACCENT_COLOR,
    fontSize: 13,
    fontWeight: '800',
  },
});
