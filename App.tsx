import 'react-native-gesture-handler';
import React from 'react';
import { SafeAreaView, StyleSheet } from 'react-native';
import EventBotScreen from './src/screens/EventBotScreen';

function App(): React.JSX.Element {
  return (
    <SafeAreaView style={styles.container}>
      <EventBotScreen />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

export default App;