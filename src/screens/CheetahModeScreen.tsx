/**
 * CheetahModeScreen — main map home screen
 *
 * Layout (all layers absolute over the map background):
 *  1. Simulated map background (full screen)
 *  2. Top bar: RealSwipe logo + cheetah/panda mode toggle
 *  3. Map pin / AI bot floating button
 *  4. Bottom discovery panel (drag sheet) with pill tabs + venue cards
 *  5. Fixed bottom tab bar
 */

import React, { useState } from 'react';
import {
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Screen } from '../../App';

const { width: SW, height: SH } = Dimensions.get('window');
const CARD_W = SW * 0.75;

// ─── Simulated map background ──────────────────────────────────────────────

function MapBackground() {
  return (
    <View style={map.root}>
      {/* Land base */}
      {/* Water bodies — roughly mimic Sydney Harbour layout */}
      <View style={[map.water, { top: '28%', left: '38%', width: '65%', height: '28%', borderRadius: 60 }]} />
      <View style={[map.water, { top: '8%', right: 0, width: '28%', height: '22%', borderRadius: 40 }]} />
      <View style={[map.water, { top: '50%', left: '15%', width: '28%', height: '12%', borderRadius: 30 }]} />
      {/* Park patches */}
      <View style={[map.park, { top: '18%', left: '5%', width: '18%', height: '10%', borderRadius: 8 }]} />
      <View style={[map.park, { top: '60%', right: '8%', width: '20%', height: '8%', borderRadius: 8 }]} />
      <View style={[map.park, { top: '38%', left: '12%', width: '12%', height: '8%', borderRadius: 8 }]} />
      {/* Horizontal roads */}
      {[0.12, 0.22, 0.34, 0.46, 0.57, 0.68, 0.78, 0.88].map(p => (
        <View key={`h${p}`} style={[map.roadH, { top: `${p * 100}%` }]} />
      ))}
      {/* Vertical roads */}
      {[0.1, 0.2, 0.32, 0.45, 0.58, 0.72, 0.85].map(p => (
        <View key={`v${p}`} style={[map.roadV, { left: `${p * 100}%` }]} />
      ))}
      {/* Diagonal arterial roads */}
      <View style={[map.diagonal, { left: '30%', transform: [{ rotate: '22deg' }] }]} />
      <View style={[map.diagonal, { left: '55%', transform: [{ rotate: '-18deg' }] }]} />
      {/* Suburb labels */}
      <Text style={[map.label, { top: '14%', left: '8%' }]}>Artarmon</Text>
      <Text style={[map.label, { top: '22%', left: '28%' }]}>Naremburn</Text>
      <Text style={[map.label, { top: '14%', right: '12%' }]}>Mosman</Text>
      <Text style={[map.label, { top: '38%', left: '20%' }]}>North{'\n'}Sydney</Text>
      <Text style={[map.label, { top: '52%', left: '5%' }]}>Balmain</Text>
      <Text style={[map.label, { top: '35%', right: '10%' }]}>Sydney{'\n'}Harbour</Text>
      <Text style={[map.label, { top: '55%', left: '28%' }]}>Milsons{'\n'}Point</Text>
      <Text style={[map.label, { top: '65%', left: '15%' }]}>Pyrmont</Text>
    </View>
  );
}

const map = StyleSheet.create({
  root: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#e8e4d9',
    overflow: 'hidden',
  },
  water: {
    position: 'absolute',
    backgroundColor: '#b8d4e8',
  },
  park: {
    position: 'absolute',
    backgroundColor: '#c9e0c0',
  },
  roadH: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: '#fff',
    opacity: 0.55,
  },
  roadV: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 2,
    backgroundColor: '#fff',
    opacity: 0.55,
  },
  diagonal: {
    position: 'absolute',
    top: '-20%',
    width: 2.5,
    height: '120%',
    backgroundColor: '#fff',
    opacity: 0.5,
  },
  label: {
    position: 'absolute',
    fontSize: 10,
    color: '#555',
    fontWeight: '500',
    lineHeight: 13,
  },
});

// ─── Mode toggle ──────────────────────────────────────────────────────────

function ModeToggle() {
  const [cheetahMode, setCheetahMode] = useState(true);
  return (
    <TouchableOpacity
      style={styles.modeToggle}
      onPress={() => setCheetahMode(v => !v)}
      activeOpacity={0.85}
    >
      <Text style={styles.modeEmoji}>🐆</Text>
      <View style={[styles.toggleTrack, { backgroundColor: '#F0A500' }]}>
        <View style={[styles.toggleKnob, cheetahMode ? styles.knobLeft : styles.knobRight]} />
      </View>
      <Text style={styles.modeEmoji}>🐼</Text>
    </TouchableOpacity>
  );
}

// ─── Venue card ───────────────────────────────────────────────────────────

interface Venue {
  id: string;
  name: string;
  suburb: string;
  bg: string;
  accent: string;
}

function VenueCard({ venue }: { venue: Venue }) {
  return (
    <View style={[styles.venueCard, { backgroundColor: venue.bg }]}>
      {/* Simulated building texture */}
      <View style={styles.venueTexture}>
        {[...Array(6)].map((_, i) => (
          <View key={i} style={[styles.textureRow, { opacity: 0.06 + i * 0.02 }]} />
        ))}
      </View>
      {/* Dark gradient overlay at bottom */}
      <View style={styles.venueGradient} />
      <View style={styles.venueInfo}>
        <Text style={styles.venueName}>{venue.name}</Text>
        <Text style={styles.venueSuburb}>{venue.suburb}</Text>
      </View>
    </View>
  );
}

const VENUES: Venue[] = [
  { id: '1', name: 'University of Technology\nSydney', suburb: 'Sydney', bg: '#4a6080', accent: '#6a8aaa' },
  { id: '2', name: 'University of Sydney', suburb: 'Sydney', bg: '#5a6e44', accent: '#7a9264' },
];

// ─── Main screen ──────────────────────────────────────────────────────────

interface Props {
  navigate: (screen: Screen) => void;
}

export default function CheetahModeScreen({ navigate }: Props) {
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState<'hotspots' | 'events'>('hotspots');

  // Bottom panel sits above the tab bar
  const tabBarH = 56 + Math.max(insets.bottom, 8);
  const panelBottom = tabBarH;

  return (
    <View style={styles.root}>
      {/* ── 1. Map background ───────────────────────── */}
      <MapBackground />

      {/* ── 2. Top bar ─────────────────────────────── */}
      <SafeAreaView style={styles.topOverlay} pointerEvents="box-none">
        <View style={styles.topRow}>
          <View style={styles.logoRow}>
            <Text style={styles.logoBlack}>Real</Text>
            <Text style={styles.logoRed}>Swipe</Text>
            <Text style={styles.logoHeart}>♥</Text>
          </View>
          <ModeToggle />
        </View>
      </SafeAreaView>

      {/* ── 3. Map pin / AI bot floating button ────── */}
      <View style={[styles.mapPinWrap, { bottom: panelBottom + SH * 0.08 }]}>
        <TouchableOpacity
          style={styles.mapPin}
          onPress={() => navigate('eventBot')}
          activeOpacity={0.85}
        >
          <Text style={styles.mapPinEmoji}>🐆</Text>
        </TouchableOpacity>
      </View>

      {/* ── 4. Bottom discovery panel ──────────────── */}
      <View style={[styles.panel, { bottom: panelBottom }]}>
        <View style={styles.dragHandle} />
        <Text style={styles.panelHeading}>What's happening around</Text>

        {/* Pills + FAB row */}
        <View style={styles.pillRow}>
          <TouchableOpacity
            style={[styles.pill, activeTab === 'hotspots' && styles.pillActive]}
            onPress={() => setActiveTab('hotspots')}
          >
            <Text style={styles.pillText}>Hotspots</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.pill, activeTab === 'events' && styles.pillActive]}
            onPress={() => setActiveTab('events')}
          >
            <Text style={styles.pillText}>Events</Text>
          </TouchableOpacity>
          {/* Spacer */}
          <View style={{ flex: 1 }} />
          <TouchableOpacity
            style={styles.fabAdd}
            onPress={() => navigate('eventBot')}
            activeOpacity={0.8}
          >
            <Text style={styles.fabAddText}>+</Text>
          </TouchableOpacity>
        </View>

        {/* Horizontal venue cards */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.cardsRow}
          snapToInterval={CARD_W + 12}
          decelerationRate="fast"
        >
          {VENUES.map(v => <VenueCard key={v.id} venue={v} />)}
        </ScrollView>
      </View>

      {/* ── 5. Bottom tab bar ──────────────────────── */}
      <View style={[styles.tabBar, { paddingBottom: Math.max(insets.bottom, 8) }]}>
        <TouchableOpacity onPress={() => navigate('cheetahMode')} style={styles.tabItem}>
          <View style={styles.tabActiveCircle}>
            <Text style={styles.tabEmoji}>🐆</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity style={styles.tabItem}>
          <View>
            <Text style={[styles.tabEmoji, { opacity: 0.4 }]}>🌸</Text>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>1</Text>
            </View>
          </View>
        </TouchableOpacity>

        <TouchableOpacity style={styles.tabItem}>
          <Text style={[styles.tabEmoji, { opacity: 0.4 }]}>💬</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigate('profile')} style={styles.tabItem}>
          <Text style={[styles.tabEmoji, { opacity: 0.5 }]}>⚙️</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#e8e4d9',
  },

  // Top bar
  topOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 6,
    paddingBottom: 4,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.85)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  logoBlack: { fontSize: 20, fontWeight: '800', color: '#1a1a1a' },
  logoRed: { fontSize: 20, fontWeight: '800', color: '#E8315B' },
  logoHeart: { fontSize: 18, color: '#E8315B', marginLeft: 2 },

  // Mode toggle
  modeToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 24,
    paddingHorizontal: 10,
    paddingVertical: 6,
    gap: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.14,
    shadowRadius: 6,
    elevation: 4,
  },
  modeEmoji: { fontSize: 22 },
  toggleTrack: {
    width: 38,
    height: 22,
    borderRadius: 11,
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  toggleKnob: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.22,
    shadowRadius: 2,
    elevation: 2,
  },
  knobLeft: { alignSelf: 'flex-start' },
  knobRight: { alignSelf: 'flex-end' },

  // Map pin / AI bot button
  mapPinWrap: {
    position: 'absolute',
    alignSelf: 'center',
    zIndex: 8,
  },
  mapPin: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#F5EDD6',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2.5,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.22,
    shadowRadius: 5,
    elevation: 5,
  },
  mapPinEmoji: { fontSize: 26 },

  // Bottom discovery panel
  panel: {
    position: 'absolute',
    left: 0,
    right: 0,
    backgroundColor: 'rgba(255,255,255,0.97)',
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    borderWidth: 1.5,
    borderColor: 'rgba(232,49,91,0.18)',
    borderBottomWidth: 0,
    paddingTop: 10,
    paddingHorizontal: 16,
    paddingBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.09,
    shadowRadius: 12,
    elevation: 14,
    zIndex: 12,
  },
  dragHandle: {
    width: 38,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#ccc',
    alignSelf: 'center',
    marginBottom: 12,
  },
  panelHeading: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 12,
  },
  pillRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
    gap: 10,
  },
  pill: {
    paddingHorizontal: 18,
    paddingVertical: 9,
    borderRadius: 22,
    backgroundColor: '#FFE4EB',
  },
  pillActive: {
    backgroundColor: '#FFCDD8',
  },
  pillText: {
    color: '#E8315B',
    fontWeight: '600',
    fontSize: 14,
  },
  fabAdd: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
  },
  fabAddText: {
    fontSize: 26,
    lineHeight: 28,
    color: '#E8315B',
    fontWeight: '300',
    marginTop: -2,
  },

  // Venue cards
  cardsRow: {
    paddingRight: 16,
    gap: 12,
  },
  venueCard: {
    width: CARD_W,
    height: 200,
    borderRadius: 18,
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  venueTexture: {
    ...StyleSheet.absoluteFillObject,
    flexDirection: 'column',
    justifyContent: 'space-around',
    paddingVertical: 10,
  },
  textureRow: {
    height: 22,
    marginHorizontal: 16,
    backgroundColor: '#fff',
    borderRadius: 3,
  },
  venueGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 100,
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
  venueInfo: {
    padding: 14,
  },
  venueName: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '700',
    lineHeight: 22,
  },
  venueSuburb: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 13,
    marginTop: 2,
  },

  // Tab bar
  tabBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#ececec',
    paddingTop: 8,
    zIndex: 20,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
  },
  tabEmoji: { fontSize: 24 },
  tabActiveCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#F5EDD6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -8,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#E8315B',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#fff',
    paddingHorizontal: 3,
  },
  badgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '700',
    lineHeight: 13,
  },
});
