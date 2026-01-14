import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View, AppState, useColorScheme, SafeAreaView } from 'react-native';
import { getDailyWord, saveDailyWordToSharedDetails } from './src/utils/dailyWord';
import { Word } from './src/data/words';
import { LinearGradient } from 'expo-linear-gradient';

export default function App() {
  const [dailyWord, setDailyWord] = useState<Word | null>(null);
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  useEffect(() => {
    const loadDailyWord = async () => {
      const word = getDailyWord();
      setDailyWord(word);
      try {
        await saveDailyWordToSharedDetails(word);
      } catch (e) {
        console.error("Save Error:", e);
      }
    };

    loadDailyWord();

    const subscription = AppState.addEventListener('change', nextAppState => {
      if (nextAppState === 'active') {
        loadDailyWord();
      }
    });

    return () => {
      subscription.remove();
    };
  }, []);

  if (!dailyWord) {
    return (
      <View style={[styles.container, isDark && styles.containerDark]}>
        <Text style={[styles.loadingText, isDark && styles.textDark]}>Загрузка...</Text>
        <StatusBar style={isDark ? 'light' : 'dark'} />
      </View>
    );
  }

  return (
    <SafeAreaView style={[styles.container, isDark && styles.containerDark]}>
      <LinearGradient
        colors={isDark ? ['#1a2a6c', '#b21f1f', '#fdbb2d'] : ['#6a11cb', '#2575fc']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.backgroundGradient}
      />

      <View style={styles.content}>
        <Text style={[styles.header, isDark && styles.textDark]}>Günün Kelimesi</Text>

        <View style={[styles.card, isDark && styles.cardDark]}>
          <Text style={styles.russian}>{dailyWord.russian}</Text>
          <Text style={[styles.pronunciation, isDark && styles.textSecondaryDark]}>
            /{dailyWord.pronunciation}/
          </Text>

          <View style={[styles.divider, isDark && styles.dividerDark]} />

          <Text style={[styles.turkish, isDark && styles.textDark]}>
            {dailyWord.turkish}
          </Text>
        </View>

        <View style={styles.footer}>
          <Text style={[styles.footerText, isDark && styles.textSecondaryDark]}>
            Her gün yeni bir kelime ile Rusçanı geliştir.
          </Text>
        </View>
      </View>

      <StatusBar style="light" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  containerDark: {
    backgroundColor: '#121212',
  },
  backgroundGradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    height: '40%',
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
    opacity: 0.8,
  },
  content: {
    flex: 1,
    paddingHorizontal: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: -50,
  },
  header: {
    fontSize: 28,
    fontWeight: '900',
    color: '#fff',
    marginBottom: 30,
    letterSpacing: 1,
    textShadowColor: 'rgba(0, 0, 0, 0.2)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  card: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    width: '100%',
    padding: 40,
    borderRadius: 32,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 8,
  },
  cardDark: {
    backgroundColor: '#1E1E1E',
    shadowOpacity: 0.4,
  },
  russian: {
    fontSize: 42,
    fontWeight: 'bold',
    color: '#2575fc',
    textAlign: 'center',
    marginBottom: 8,
  },
  pronunciation: {
    fontSize: 20,
    color: '#666',
    fontWeight: '500',
    marginBottom: 20,
  },
  divider: {
    height: 1,
    width: '60%',
    backgroundColor: '#EEE',
    marginVertical: 20,
  },
  dividerDark: {
    backgroundColor: '#333',
  },
  turkish: {
    fontSize: 26,
    fontWeight: '600',
    color: '#1a1a1a',
    textAlign: 'center',
  },
  textDark: {
    color: '#FFFFFF',
  },
  textSecondaryDark: {
    color: '#AAAAAA',
  },
  loadingText: {
    fontSize: 18,
    fontWeight: '500',
    color: '#666',
  },
  footer: {
    marginTop: 40,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
    lineHeight: 20,
  },
});
