import { onMounted, provide, ref, watch } from 'vue';
import { type Composer } from 'vue-i18n';

import axios from 'axios';
import dayjs from 'dayjs';

import { changeLanguageKey, currentLanguageKey } from '@/config/injection-keys';
import languages from '@/config/languages';
import { type AccountStore } from '@/stores';

const LANGUAGE_STORAGE_KEY = 'currentLanguage';

type Translations = Record<string, any>;

/** The translations of the application in a language. */
const loadApplicationTranslations = async (language: string): Promise<Translations> =>
  (await import(`../../i18n/${language}/${language}.js`)).default;

/**
 * Keeps the language of the application: the one the user chose, else the one of the account, the one of the browser or
 * the native one. Loads its translations, sets the locale of the page and provides the current language and the function
 * that changes it. The translations are loaded by loadTranslations, the files of the application by default.
 */
export const useLanguage = ({
  composer,
  store,
  loadTranslations = loadApplicationTranslations,
}: {
  composer: Pick<Composer, 'locale' | 'setLocaleMessage'>;
  store: AccountStore;
  loadTranslations?: (language: string) => Promise<Translations>;
}) => {
  const supportedLanguages: Record<string, { name: string; rtl?: boolean }> = languages();
  const loadedLanguages = new Set<string>();
  const storedLanguage = () => localStorage.getItem(LANGUAGE_STORAGE_KEY);
  const currentLanguage = ref<string | undefined>();

  const isLanguageSupported = (language?: string | null): language is string => Boolean(language && supportedLanguages[language]);

  const refreshTranslation = async (language: string) => {
    if (!loadedLanguages.has(language)) {
      composer.setLocaleMessage(language, await loadTranslations(language));
      loadedLanguages.add(language);
    }
  };

  const setLocale = (language: string) => {
    dayjs.locale(language);
    composer.locale.value = language;
    axios.defaults.headers.common['Accept-Language'] = language;
    document.querySelector('html')?.setAttribute('lang', language);
  };

  const changeLanguage = async (newLanguage?: string | null) => {
    if (newLanguage && composer.locale.value !== newLanguage) {
      await refreshTranslation(newLanguage);
      currentLanguage.value = newLanguage;
      localStorage.setItem(LANGUAGE_STORAGE_KEY, newLanguage);
    }
  };

  provide(currentLanguageKey, composer.locale);
  provide(changeLanguageKey, changeLanguage);

  watch(
    () => store.account,
    async value => {
      if (!storedLanguage()) {
        await changeLanguage(value?.langKey);
      }
    },
  );

  watch(currentLanguage, value => {
    if (value) {
      setLocale(value);
    }
  });

  onMounted(async () => {
    await changeLanguage([storedLanguage(), store.account?.langKey, navigator.language, 'en'].find(isLanguageSupported));
  });

  return { changeLanguage };
};
