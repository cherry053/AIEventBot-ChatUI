/**
 * OnboardingGenderScreen
 *
 * Step 3 of onboarding — gender selection.
 * Three options: Male, Female, Non-binary.
 * The selected option gets a red border + red icon/text; others are white cards.
 */

import React, {useState} from 'react';
import {
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {Screen} from '../../App';

interface Props {
  navigate: (screen: Screen) => void;
  onNext: (gender: string) => void;
}

const OPTIONS = [
  {label: 'Male',       symbol: '♂'},
  {label: 'Female',     symbol: '♀'},
  {label: 'Non-binary', symbol: '⚧'},
] as const;

export default function OnboardingGenderScreen({onNext}: Props) {
  const [selected, setSelected] = useState<string | null>(null);

  function handleNext() {
    if (!selected) {
      return;
    }
    onNext(selected);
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
          What's your <Text style={styles.titleAccent}>gender</Text>?
        </Text>

        {OPTIONS.map(opt => {
          const isActive = selected === opt.label;
          return (
            <TouchableOpacity
              key={opt.label}
              style={[styles.option, isActive && styles.optionActive]}
              activeOpacity={0.75}
              onPress={() => setSelected(opt.label)}>
              <Text style={[styles.optionSymbol, isActive && styles.optionSymbolActive]}>
                {opt.symbol}
              </Text>
              <Text style={[styles.optionLabel, isActive && styles.optionLabelActive]}>
                {opt.label}
              </Text>
            </TouchableOpacity>
          );
        })}

        <TouchableOpacity
          style={[styles.nextBtn, !selected && styles.nextBtnDisabled]}
          disabled={!selected}
          activeOpacity={0.85}
          onPress={handleNext}>
          <Text style={styles.nextBtnText}>NEXT</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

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
    paddingTop: 40,
    gap: 14,
  },

  title: {
    fontSize: 22,
    fontWeight: '800',
    color: '#1a1a1a',
    textAlign: 'center',
    marginBottom: 10,
  },
  titleAccent: {color: '#E8315B'},

  option: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#e8e8e8',
    borderRadius: 30,
    paddingVertical: 16,
    paddingHorizontal: 20,
    backgroundColor: '#fff',
    gap: 14,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  optionActive: {
    borderColor: '#E8315B',
  },
  optionSymbol: {
    fontSize: 22,
    color: '#888',
  },
  optionSymbolActive: {
    color: '#E8315B',
  },
  optionLabel: {
    fontSize: 17,
    fontWeight: '500',
    color: '#333',
  },
  optionLabelActive: {
    color: '#E8315B',
    fontWeight: '700',
  },

  nextBtn: {
    marginTop: 10,
    paddingVertical: 16,
    borderRadius: 30,
    backgroundColor: '#E8315B',
    alignItems: 'center',
  },
  nextBtnDisabled: {backgroundColor: '#e0e0e0'},
  nextBtnText: {color: '#fff', fontSize: 17, fontWeight: '800', letterSpacing: 1},
});
