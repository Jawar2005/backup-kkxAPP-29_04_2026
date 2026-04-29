import { StyleSheet } from 'react-native';
import { PRIMARY_COLOR, SECONDARY_COLOR, BORDER_COLOR, SKELETON_COLOR } from './constants';

// ── Spacing Scale ──────────────────────────────────────────────────
export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

// ── Border Radii ───────────────────────────────────────────────────
export const RADII = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  pill: 999,
} as const;

// ── Typography ─────────────────────────────────────────────────────
export const TYPOGRAPHY = StyleSheet.create({
  h1: { fontSize: 28, fontWeight: '900', color: '#111827', letterSpacing: -0.6 },
  h2: { fontSize: 22, fontWeight: '800', color: '#1F2937' },
  h3: { fontSize: 17, fontWeight: '800', color: '#374151' },
  body: { fontSize: 14, fontWeight: '500', color: '#4B5563', lineHeight: 20 },
  bodyBold: { fontSize: 14, fontWeight: '700', color: '#111827' },
  caption: { fontSize: 12, fontWeight: '600', color: '#6B7280' },
  label: { fontSize: 11, fontWeight: '700', color: '#9CA3AF', textTransform: 'uppercase' as const, letterSpacing: 0.5 },
  price: { fontSize: 15, fontWeight: '800', color: '#23A34B' },
  priceLarge: { fontSize: 24, fontWeight: '900', color: PRIMARY_COLOR },
});

// ── Shadows ────────────────────────────────────────────────────────
export const SHADOWS = {
  card: {
    shadowColor: '#0F172A',
    shadowOpacity: 0,
    shadowRadius: 0,
    shadowOffset: { width: 0, height: 0 },
    elevation: 0,
  },
  cardLarge: {
    shadowColor: '#0F172A',
    shadowOpacity: 0,
    shadowRadius: 0,
    shadowOffset: { width: 0, height: 0 },
    elevation: 0,
  },
  float: {
    shadowColor: '#0F172A',
    shadowOpacity: 0,
    shadowRadius: 0,
    shadowOffset: { width: 0, height: 0 },
    elevation: 0,
  },
  subtle: {
    shadowColor: '#0F172A',
    shadowOpacity: 0,
    shadowRadius: 0,
    shadowOffset: { width: 0, height: 0 },
    elevation: 0,
  },
} as const;

// ── Reusable Mixins ────────────────────────────────────────────────
export const MIXINS = StyleSheet.create({
  sectionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADII.xl,
    padding: SPACING.lg,
    marginBottom: 14,
    ...SHADOWS.card,
  },
  glassCard: {
    backgroundColor: 'rgba(255,255,255,0.88)',
    borderRadius: RADII.xl,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: 'rgba(226,232,240,0.6)',
  },
  sectionHeader: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'space-between' as const,
    paddingHorizontal: SPACING.lg,
    marginBottom: 10,
  },
  pillBadge: {
    borderRadius: RADII.pill,
    paddingHorizontal: 10,
    paddingVertical: 5,
    backgroundColor: SECONDARY_COLOR,
  },
  skeletonBase: {
    backgroundColor: SKELETON_COLOR,
    borderRadius: RADII.md,
    overflow: 'hidden' as const,
  },
  row: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
  },
  rowBetween: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'space-between' as const,
  },
  separator: {
    height: 1,
    backgroundColor: BORDER_COLOR,
  },
});
