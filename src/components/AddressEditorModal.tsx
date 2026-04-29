// components/AddressEditorModal.tsx

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TextInput,
  TouchableOpacity,
  ScrollView,
  FlatList,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import Feather from 'react-native-vector-icons/Feather';
import { Address } from '../services/StorageService';
import { PRIMARY_COLOR } from '../constants';

const DINDIGUL_AREAS = [
  'RM Colony',
  'NGO Colony',
  'Nagal Nagar',
  'Begambur',
  'Kurinji Nagar',
  'Balakrishnapuram',
  'Anna Nagar',
  'Govindapuram',
  'Ashok Nagar',
  'MVM Nagar',
  'Masilamanipuram',
];

interface AddressEditorModalProps {
  visible: boolean;
  address: Address | null;
  onClose: () => void;
  onSave: (address: Address) => void;
}

const AddressEditorModal = ({
  visible,
  address,
  onClose,
  onSave,
}: AddressEditorModalProps) => {
  const [formData, setFormData] = useState<Address>(
    address || {
      id: '',
      type: 'home',
      fullAddress: '',
      city: 'Dindigul',
      area: '',
      landmark: '',
      latitude: 0,
      longitude: 0,
      isDefault: false,
    }
  );

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showAreaPicker, setShowAreaPicker] = useState(false);

  React.useEffect(() => {
    if (address) {
      setFormData({
        ...address,
        city: 'Dindigul',
        area: address.area || '',
        landmark: address.landmark || '',
      });
      return;
    }

    setFormData({
      id: '',
      type: 'home',
      fullAddress: '',
      city: 'Dindigul',
      area: '',
      landmark: '',
      latitude: 0,
      longitude: 0,
      isDefault: false,
    });
    setErrors({});
  }, [address, visible]);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.fullAddress.trim()) {
      newErrors.fullAddress = 'Address is required';
    }
    if (!formData.area.trim()) {
      newErrors.area = 'Please select an area';
    }
    if (!formData.landmark.trim()) {
      newErrors.landmark = 'Nearby landmark is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (validateForm()) {
      onSave({
        ...formData,
        city: 'Dindigul',
      });
      onClose();
    }
  };

  const handleSelectArea = (area: string) => {
    setFormData({ ...formData, area });
    setErrors({ ...errors, area: '' });
    setShowAreaPicker(false);
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={false}
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose}>
            <MaterialIcons name="close" size={24} color="#111827" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{address ? 'Edit Address' : 'Add Address'}</Text>
          <View style={styles.spacer} />
        </View>

        {/* Form */}
        <ScrollView style={styles.scrollContent} keyboardShouldPersistTaps="handled">
          {/* Address Type */}
          <View style={styles.section}>
            <Text style={styles.label}>Address Type</Text>
            <View style={styles.typeSelector}>
              {(['home', 'work', 'other'] as const).map((type) => (
                <TouchableOpacity
                  key={type}
                  style={[
                    styles.typeButton,
                    formData.type === type && styles.typeButtonActive,
                  ]}
                  onPress={() => setFormData({ ...formData, type })}
                >
                  <MaterialIcons
                    name={type === 'home' ? 'home' : type === 'work' ? 'work' : 'location-on'}
                    size={20}
                    color={formData.type === type ? PRIMARY_COLOR : '#6B7280'}
                  />
                  <Text
                    style={[
                      styles.typeButtonText,
                      formData.type === type && styles.typeButtonTextActive,
                    ]}
                  >
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Full Address */}
          <View style={styles.section}>
            <Text style={styles.label}>Full Address <Text style={styles.required}>*</Text></Text>
            <TextInput
              style={[styles.input, errors.fullAddress && styles.inputError]}
              placeholder="House no., Street, Building name..."
              value={formData.fullAddress}
              onChangeText={(text) =>
                setFormData({ ...formData, fullAddress: text })
              }
              multiline
              numberOfLines={3}
              placeholderTextColor="#9CA3AF"
            />
            {errors.fullAddress && (
              <Text style={styles.errorText}>{errors.fullAddress}</Text>
            )}
          </View>

          {/* City — Fixed Dindigul */}
          <View style={styles.section}>
            <Text style={styles.label}>City</Text>
            <View style={styles.fixedField}>
              <MaterialIcons name="location-city" size={18} color="#9CA3AF" />
              <Text style={styles.fixedFieldText}>Dindigul</Text>
              <View style={styles.fixedBadge}>
                <Text style={styles.fixedBadgeText}>FIXED</Text>
              </View>
            </View>
          </View>

          {/* Area Selector */}
          <View style={styles.section}>
            <Text style={styles.label}>Area <Text style={styles.required}>*</Text></Text>
            <TouchableOpacity
              style={[
                styles.areaSelector,
                errors.area ? styles.inputError : null,
                formData.area ? styles.areaSelectorFilled : null,
              ]}
              onPress={() => setShowAreaPicker(true)}
              activeOpacity={0.7}
            >
              <MaterialIcons
                name="map"
                size={18}
                color={formData.area ? PRIMARY_COLOR : '#9CA3AF'}
              />
              <Text
                style={[
                  styles.areaSelectorText,
                  formData.area ? styles.areaSelectorTextFilled : null,
                ]}
              >
                {formData.area || 'Select your area'}
              </Text>
              <Feather name="chevron-down" size={18} color="#9CA3AF" />
            </TouchableOpacity>
            {errors.area && (
              <Text style={styles.errorText}>{errors.area}</Text>
            )}
          </View>

          {/* Nearby Landmark */}
          <View style={styles.section}>
            <Text style={styles.label}>Nearby Landmark <Text style={styles.required}>*</Text></Text>
            <TextInput
              style={[styles.input, errors.landmark && styles.inputError]}
              placeholder="E.g. Near SBI Bank, Opposite bus stop..."
              value={formData.landmark}
              onChangeText={(text) =>
                setFormData({ ...formData, landmark: text })
              }
              placeholderTextColor="#9CA3AF"
            />
            {errors.landmark && (
              <Text style={styles.errorText}>{errors.landmark}</Text>
            )}
          </View>

          {/* Set as Default */}
          <View style={styles.section}>
            <TouchableOpacity
              style={styles.checkboxRow}
              onPress={() =>
                setFormData({ ...formData, isDefault: !formData.isDefault })
              }
            >
              <View
                style={[
                  styles.checkbox,
                  formData.isDefault && styles.checkboxChecked,
                ]}
              >
                {formData.isDefault && (
                  <MaterialIcons
                    name="check"
                    size={16}
                    color="#ffffff"
                  />
                )}
              </View>
              <Text style={styles.checkboxLabel}>
                Set as default delivery address
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.bottomSpacer} />
        </ScrollView>

        {/* Save Button */}
        <View style={styles.footer}>
          <TouchableOpacity
            style={styles.cancelButton}
            onPress={onClose}
          >
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.saveButton}
            onPress={handleSave}
          >
            <MaterialIcons name="check" size={20} color="#ffffff" />
            <Text style={styles.saveButtonText}>Save Address</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* ── Area Picker Bottom Sheet ── */}
      <Modal
        visible={showAreaPicker}
        animationType="slide"
        transparent
        onRequestClose={() => setShowAreaPicker(false)}
      >
        <View style={areaStyles.overlay}>
          <View style={areaStyles.sheet}>
            {/* Sheet header */}
            <View style={areaStyles.sheetHeader}>
              <Text style={areaStyles.sheetTitle}>Select Area</Text>
              <TouchableOpacity
                style={areaStyles.sheetClose}
                onPress={() => setShowAreaPicker(false)}
              >
                <Feather name="x" size={18} color="#6B7280" />
              </TouchableOpacity>
            </View>

            <Text style={areaStyles.sheetSub}>
              Choose your area in Dindigul for accurate delivery
            </Text>

            {/* Area List */}
            <FlatList
              data={DINDIGUL_AREAS}
              keyExtractor={(item) => item}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={areaStyles.listContent}
              renderItem={({ item }) => {
                const isSelected = formData.area === item;
                return (
                  <TouchableOpacity
                    style={[
                      areaStyles.areaItem,
                      isSelected && areaStyles.areaItemSelected,
                    ]}
                    onPress={() => handleSelectArea(item)}
                    activeOpacity={0.7}
                  >
                    <View style={areaStyles.areaItemLeft}>
                      <MaterialIcons
                        name="location-on"
                        size={20}
                        color={isSelected ? PRIMARY_COLOR : '#9CA3AF'}
                      />
                      <Text
                        style={[
                          areaStyles.areaItemText,
                          isSelected && areaStyles.areaItemTextSelected,
                        ]}
                      >
                        {item}
                      </Text>
                    </View>
                    {isSelected && (
                      <View style={areaStyles.checkCircle}>
                        <Feather name="check" size={14} color="#FFFFFF" />
                      </View>
                    )}
                  </TouchableOpacity>
                );
              }}
            />
          </View>
        </View>
      </Modal>
    </Modal>
  );
};

export default AddressEditorModal;

/* ── Main form styles ── */
const styles = StyleSheet.create({
  spacer: {
    width: 24,
  },
  bottomSpacer: {
    height: 30,
  },
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
  },
  scrollContent: {
    flex: 1,
    paddingHorizontal: 16,
  },
  section: {
    paddingVertical: 12,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  required: {
    color: '#EF4444',
    fontWeight: '700',
  },
  input: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    fontSize: 14,
    color: '#111827',
  },
  inputError: {
    borderColor: '#EF4444',
  },
  errorText: {
    color: '#EF4444',
    fontSize: 12,
    marginTop: 4,
    fontWeight: '500',
  },
  typeSelector: {
    flexDirection: 'row',
    gap: 8,
  },
  typeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 6,
  },
  typeButtonActive: {
    backgroundColor: '#ECFDF3',
    borderColor: PRIMARY_COLOR,
  },
  typeButtonText: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '500',
  },
  typeButtonTextActive: {
    color: '#166534',
    fontWeight: '700',
  },

  /* Fixed City field */
  fixedField: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  fixedFieldText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  fixedBadge: {
    backgroundColor: '#E5E7EB',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  fixedBadgeText: {
    color: '#6B7280',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.5,
  },

  /* Area Selector */
  areaSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  areaSelectorFilled: {
    backgroundColor: '#F0FDF4',
    borderColor: PRIMARY_COLOR,
  },
  areaSelectorText: {
    flex: 1,
    fontSize: 14,
    color: '#9CA3AF',
    fontWeight: '500',
  },
  areaSelectorTextFilled: {
    color: '#111827',
    fontWeight: '600',
  },

  /* Checkbox */
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  checkboxChecked: {
    backgroundColor: PRIMARY_COLOR,
    borderColor: PRIMARY_COLOR,
  },
  checkboxLabel: {
    fontSize: 14,
    color: '#374151',
    fontWeight: '500',
  },

  /* Footer */
  footer: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#4B5563',
  },
  saveButton: {
    flex: 1,
    backgroundColor: PRIMARY_COLOR,
    borderRadius: 12,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#ffffff',
  },
});

/* ── Area Picker Bottom Sheet styles ── */
const areaStyles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '70%',
    paddingBottom: 20,
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 4,
  },
  sheetTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#111827',
  },
  sheetClose: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetSub: {
    color: '#9CA3AF',
    fontSize: 12,
    fontWeight: '500',
    paddingHorizontal: 20,
    paddingBottom: 12,
    marginTop: 4,
  },
  listContent: {
    paddingHorizontal: 12,
    paddingBottom: 10,
  },
  areaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 14,
    marginVertical: 2,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
  },
  areaItemSelected: {
    backgroundColor: '#F0FDF4',
  },
  areaItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  areaItemText: {
    fontSize: 15,
    fontWeight: '500',
    color: '#374151',
  },
  areaItemTextSelected: {
    color: PRIMARY_COLOR,
    fontWeight: '700',
  },
  checkCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: PRIMARY_COLOR,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
