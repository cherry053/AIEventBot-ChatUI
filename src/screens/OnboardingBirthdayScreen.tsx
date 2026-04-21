/**
 * OnboardingBirthdayScreen
 *
 * Step 2 of onboarding — collects the user's date of birth.
 * Uses a custom drum-roll picker (day / month / year columns) to match the
 * iOS-style wheel shown in the wireframe, without requiring any extra package.
 *
 * Blocks progression unless:
 *  - The user is 18 years old or older.
 *  - The "I confirm that I'm 18 years or older" checkbox is ticked.
 */

import React, {useRef, useState, useCallback} from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {Screen} from '../../App';

interface Props {
  navigate: (screen: Screen) => void;
  onNext: (birthday: Date) => void;
}

// ── Picker data ───────────────────────────────────────────────────────────────

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const ITEM_HEIGHT = 44;
const VISIBLE_ITEMS = 7; // rows displayed; selected is the centre (index 3)
const PICKER_HEIGHT = ITEM_HEIGHT * VISIBLE_ITEMS;
const PADDING = ITEM_HEIGHT * Math.floor(VISIBLE_ITEMS / 2); // top/bottom pad

function buildDays(month: number, year: number): number[] {
  const count = new Date(year, month + 1, 0).getDate();
  return Array.from({length: count}, (_, i) => i + 1);
}

function buildYears(): number[] {
  const current = new Date().getFullYear();
  const arr: number[] = [];
  for (let y = current - 100; y <= current - 10; y++) {
    arr.push(y);
  }
  return arr.reverse(); // newest first
}

function isAtLeast18(day: number, month: number, year: number): boolean {
  const today = new Date();
  const dob = new Date(year, month, day);
  const limit = new Date(today.getFullYear() - 18, today.getMonth(), today.getDate());
  return dob <= limit;
}

// ── Sub-component: one drum-roll column ──────────────────────────────────────

interface ColumnProps {
  items: (string | number)[];
  selectedIndex: number;
  onSelect: (index: number) => void;
  flex?: number;
}

function DrumColumn({items, selectedIndex, onSelect, flex = 1}: ColumnProps) {
  const ref = useRef<ScrollView>(null);

  // Scroll to the current selection whenever it changes from the outside.
  const scrollToIndex = useCallback(
    (idx: number, animated = true) => {
      ref.current?.scrollTo({y: idx * ITEM_HEIGHT, animated});
    },
    [],
  );

  // Initialise position on first render (no animation).
  const initialised = useRef(false);
  const handleLayout = useCallback(() => {
    if (!initialised.current) {
      initialised.current = true;
      scrollToIndex(selectedIndex, false);
    }
  }, [selectedIndex, scrollToIndex]);

  function handleScrollEnd(e: {nativeEvent: {contentOffset: {y: number}}}) {
    const raw = e.nativeEvent.contentOffset.y / ITEM_HEIGHT;
    const idx = Math.max(0, Math.min(Math.round(raw), items.length - 1));
    onSelect(idx);
  }

  return (
    <View style={[styles.column, {flex}]}>
      <ScrollView
        ref={ref}
        onLayout={handleLayout}
        snapToInterval={ITEM_HEIGHT}
        decelerationRate="fast"
        showsVerticalScrollIndicator={false}
        onMomentumScrollEnd={handleScrollEnd}
        contentContainerStyle={{paddingVertical: PADDING}}>
        {items.map((item, i) => (
          <View key={i} style={styles.columnItem}>
            <Text
              style={[
                styles.columnItemText,
                i === selectedIndex && styles.columnItemSelected,
              ]}>
              {item}
            </Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

// ── Main screen ───────────────────────────────────────────────────────────────

export default function OnboardingBirthdayScreen({onNext}: Props) {
  const years = buildYears();

  const [dayIdx, setDayIdx] = useState(17);   // default 18th
  const [monthIdx, setMonthIdx] = useState(10); // default November
  const [yearIdx, setYearIdx] = useState(
    years.indexOf(new Date().getFullYear() - 20) >= 0
      ? years.indexOf(new Date().getFullYear() - 20)
      : 0,
  );
  const [confirmed, setConfirmed] = useState(false);

  const selectedYear = years[yearIdx] ?? years[0];
  const days = buildDays(monthIdx, selectedYear);
  // Clamp day index when days-in-month shrinks (e.g. Jan 31 → Feb 28).
  const safeDayIdx = Math.min(dayIdx, days.length - 1);

  const selectedDay = days[safeDayIdx];
  const selectedMonth = monthIdx;
  const dateLabel = `${MONTHS[selectedMonth]} ${selectedDay}, ${selectedYear}`;

  const canProceed = confirmed && isAtLeast18(selectedDay, selectedMonth, selectedYear);

  function handleNext() {
    if (!canProceed) {
      return;
    }
    onNext(new Date(selectedYear, selectedMonth, selectedDay));
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* ── Logo ──────────────────────────────────────── */}
      <View style={styles.logoRow}>
        <Text style={styles.logoText}>RealSwipe</Text>
        <Text style={styles.logoHeart}>♥</Text>
      </View>

      {/* ── Body ──────────────────────────────────────── */}
      <View style={styles.body}>
        <Text style={styles.title}>
          When's your <Text style={styles.titleAccent}>birthday</Text>?
        </Text>

        {/* Selected date display */}
        <View style={styles.dateDisplay}>
          <Text style={styles.dateDisplayText}>{dateLabel}</Text>
        </View>

        {/* Drum-roll picker */}
        <View style={styles.pickerContainer}>
          {/* Selection highlight bar */}
          <View pointerEvents="none" style={styles.selectionBar} />

          <DrumColumn
            items={days}
            selectedIndex={safeDayIdx}
            onSelect={idx => setDayIdx(idx)}
            flex={1}
          />
          <DrumColumn
            items={MONTHS}
            selectedIndex={monthIdx}
            onSelect={idx => setMonthIdx(idx)}
            flex={2}
          />
          <DrumColumn
            items={years}
            selectedIndex={yearIdx}
            onSelect={idx => setYearIdx(idx)}
            flex={1}
          />
        </View>

        {/* Age confirmation checkbox */}
        <TouchableOpacity
          style={styles.checkRow}
          onPress={() => setConfirmed(v => !v)}
          activeOpacity={0.7}>
          <View style={[styles.checkbox, confirmed && styles.checkboxChecked]}>
            {confirmed && <Text style={styles.checkmark}>✓</Text>}
          </View>
          <Text style={styles.checkLabel}>I confirm that I'm 18 years or older.</Text>
        </TouchableOpacity>

        {/* NEXT */}
        <TouchableOpacity
          style={[styles.nextBtn, !canProceed && styles.nextBtnDisabled]}
          disabled={!canProceed}
          activeOpacity={0.85}
          onPress={handleNext}>
          <Text style={styles.nextBtnText}>NEXT</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  safeArea: {flex: 1, backgroundColor: '#fff'},

  logoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'center',
    paddingTop: 16,
    gap: 3,
  },
  logoText: {fontSize: 22, fontWeight: '800', color: '#1a1a1a', fontStyle: 'italic'},
  logoHeart: {fontSize: 12, color: '#E8315B', marginTop: 6},

  body: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 32,
    gap: 18,
  },

  title: {fontSize: 22, fontWeight: '800', color: '#1a1a1a', textAlign: 'center'},
  titleAccent: {color: '#E8315B'},

  dateDisplay: {
    borderWidth: 1.5,
    borderColor: '#E8315B',
    borderRadius: 30,
    paddingVertical: 14,
    alignItems: 'center',
  },
  dateDisplayText: {fontSize: 17, fontWeight: '600', color: '#E8315B'},

  // Drum-roll picker
  pickerContainer: {
    flexDirection: 'row',
    height: PICKER_HEIGHT,
    overflow: 'hidden',
  },
  selectionBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: PADDING,
    height: ITEM_HEIGHT,
    backgroundColor: 'rgba(0,0,0,0.06)',
    borderRadius: 8,
  },
  column: {
    overflow: 'hidden',
  },
  columnItem: {
    height: ITEM_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  columnItemText: {
    fontSize: 16,
    color: '#bbb',
  },
  columnItemSelected: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1a1a1a',
  },

  // Checkbox
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#ccc',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: '#E8315B',
    borderColor: '#E8315B',
  },
  checkmark: {color: '#fff', fontSize: 14, fontWeight: '700'},
  checkLabel: {flex: 1, fontSize: 14, color: '#444', lineHeight: 20},

  // Button
  nextBtn: {
    paddingVertical: 16,
    borderRadius: 30,
    backgroundColor: '#E8315B',
    alignItems: 'center',
    marginTop: 4,
  },
  nextBtnDisabled: {backgroundColor: '#e0e0e0'},
  nextBtnText: {color: '#fff', fontSize: 17, fontWeight: '800', letterSpacing: 1},
});
