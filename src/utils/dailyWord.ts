import DefaultPreference from 'react-native-default-preference';
import { Platform } from 'react-native';
import { words, Word } from '../data/words';

const SHARED_PREFS_NAME = Platform.OS === 'ios'
    ? 'group.com.ercode.newwordseveryday'
    : 'NewWordsEverydayWidgetParams';

export const getDailyWord = (): Word => {
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 0);
    const diff = now.getTime() - start.getTime();
    const oneDay = 1000 * 60 * 60 * 24;
    const dayOfYear = Math.floor(diff / oneDay);

    const wordIndex = (dayOfYear - 1) % words.length;
    return words[wordIndex];
};

export const saveDailyWordToSharedDetails = async (word: Word) => {
    // Save current word for backward compatibility or immediate display
    const data = JSON.stringify(word);

    // Save ALL words for Smart Widget logic (background updates)
    const allWordsData = JSON.stringify(words);

    try {
        await DefaultPreference.setName(SHARED_PREFS_NAME);
        await DefaultPreference.set('dailyWord', data);
        await DefaultPreference.set('allWords', allWordsData);
        console.log(`Saved dailyWord and allWords to ${Platform.OS} Shared Prefs: ${SHARED_PREFS_NAME}`);
    } catch (error) {
        console.warn(`Failed to save to ${Platform.OS} Shared Prefs:`, error);
        throw error;
    }
};
