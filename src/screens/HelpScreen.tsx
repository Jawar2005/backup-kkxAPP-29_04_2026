import React, { useState } from 'react';
import { Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Feather from 'react-native-vector-icons/Feather';
import { PRIMARY_COLOR } from '../constants';

const FAQ_DATA = [
  {
    id: '1',
    question: 'How fast is delivery?',
    answer: 'We deliver most orders within 10-30 minutes depending on your location and item availability. You can track your order in real-time from the Orders tab.',
  },
  {
    id: '2',
    question: 'How does "Ask Best Price" work?',
    answer: 'Tap "Ask for your best price" on any cart item to request a lower price. Our system reviews your request and applies the best available price instantly. Savings appear in your cart.',
  },
  {
    id: '3',
    question: 'What payment methods are accepted?',
    answer: 'We accept Cash on Delivery, UPI, Debit Cards, and Wallet payments. More payment options are being added soon.',
  },
  {
    id: '4',
    question: 'Can I return or refund items?',
    answer: 'Yes! If you receive damaged or wrong items, contact us within 24 hours. We offer full refunds or free replacements for quality issues.',
  },
  {
    id: '5',
    question: 'What is the minimum order amount?',
    answer: 'There is no minimum order amount. However, orders above ₹200 get free delivery, otherwise a ₹40 delivery fee applies.',
  },
  {
    id: '6',
    question: 'How do promo codes work?',
    answer: 'Enter a valid promo code at checkout or in the cart. Discounts are applied instantly. You can use codes like FRESH10 for 10% off your first order.',
  },
];

const CONTACT_OPTIONS = [
  { id: 'phone', icon: 'phone', label: 'Call Us', detail: '+91 88832 54695', action: 'tel:+918883254695' },
  { id: 'email', icon: 'mail', label: 'Email', detail: 'support@kaikarixpress.com', action: 'mailto:support@kaikarixpress.com' },
  { id: 'whatsapp', icon: 'message-circle', label: 'WhatsApp', detail: 'Chat with us', action: 'https://wa.me/918883254695' },
];

const HelpScreen = ({ navigation }: any) => {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Feather name="arrow-left" size={22} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Help & Support</Text>
        <View style={styles.spacer} />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.heroCard}>
          <View style={styles.heroIcon}>
            <Feather name="help-circle" size={28} color={PRIMARY_COLOR} />
          </View>
          <Text style={styles.heroTitle}>How can we help?</Text>
          <Text style={styles.heroSubtitle}>Find answers or reach out to our support team</Text>
        </View>

        <Text style={styles.sectionTitle}>Frequently Asked Questions</Text>
        <View style={styles.faqContainer}>
          {FAQ_DATA.map(item => (
            <TouchableOpacity
              key={item.id}
              style={styles.faqItem}
              activeOpacity={0.85}
              onPress={() => setExpandedId(prev => prev === item.id ? null : item.id)}
            >
              <View style={styles.faqHeader}>
                <Text style={styles.faqQuestion}>{item.question}</Text>
                <Feather
                  name={expandedId === item.id ? 'chevron-up' : 'chevron-down'}
                  size={18}
                  color="#8A80A1"
                />
              </View>
              {expandedId === item.id && (
                <Text style={styles.faqAnswer}>{item.answer}</Text>
              )}
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.sectionTitle}>Contact Support</Text>
        <View style={styles.contactContainer}>
          {CONTACT_OPTIONS.map(option => (
            <TouchableOpacity
              key={option.id}
              style={styles.contactCard}
              onPress={() => Linking.openURL(option.action).catch(() => {})}
              activeOpacity={0.85}
            >
              <View style={styles.contactIcon}>
                <Feather name={option.icon as any} size={20} color={PRIMARY_COLOR} />
              </View>
              <View style={styles.contactBody}>
                <Text style={styles.contactLabel}>{option.label}</Text>
                <Text style={styles.contactDetail}>{option.detail}</Text>
              </View>
              <Feather name="external-link" size={16} color="#B0A4C4" />
            </TouchableOpacity>
          ))}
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
  heroCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    marginBottom: 20,
  },
  heroIcon: {
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: '#ECFDF5',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  heroTitle: {
    color: '#111827',
    fontSize: 20,
    fontWeight: '800',
  },
  heroSubtitle: {
    color: '#6B617F',
    fontSize: 13,
    marginTop: 6,
    textAlign: 'center',
  },
  sectionTitle: {
    color: '#111827',
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 12,
  },
  faqContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 20,
  },
  faqItem: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F0FF',
  },
  faqHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  faqQuestion: {
    flex: 1,
    color: '#111827',
    fontSize: 14,
    fontWeight: '700',
    paddingRight: 12,
  },
  faqAnswer: {
    color: '#6B617F',
    fontSize: 13,
    lineHeight: 20,
    marginTop: 10,
  },
  contactContainer: {
    gap: 10,
  },
  contactCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    gap: 14,
  },
  contactIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#ECFDF5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  contactBody: {
    flex: 1,
  },
  contactLabel: {
    color: '#111827',
    fontSize: 14,
    fontWeight: '700',
  },
  contactDetail: {
    color: '#8A80A1',
    fontSize: 12,
    marginTop: 2,
  },
});

export default HelpScreen;
