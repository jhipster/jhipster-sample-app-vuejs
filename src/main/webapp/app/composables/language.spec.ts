import { type Mock, beforeEach, describe, expect, it, vi } from 'vitest';
import { defineComponent, inject, nextTick, ref } from 'vue';

import { createTestingPinia } from '@pinia/testing';
import { flushPromises, mount } from '@vue/test-utils';

import { changeLanguageKey, currentLanguageKey } from '@/config/injection-keys';
import { type AccountStore, useStore } from '@/stores';

import { useLanguage } from './language';

describe('language', () => {
  let store: AccountStore;
  let loadTranslations: Mock<(language: string) => Promise<Record<string, any>>>;
  let provided: { currentLanguage?: unknown; changeLanguage?: (language?: string | null) => Promise<void> };

  const mountLanguage = (locale = 'xx') => {
    const composer = { locale: ref(locale), setLocaleMessage: vi.fn(), mergeLocaleMessage: vi.fn() };
    const Child = defineComponent({
      setup() {
        provided = { currentLanguage: inject(currentLanguageKey), changeLanguage: inject(changeLanguageKey) };
        return () => null;
      },
    });
    mount(
      defineComponent({
        components: { Child },
        setup() {
          useLanguage({ composer: composer as any, store, loadTranslations });
        },
        template: '<Child />',
      }),
    );
    return composer;
  };

  beforeEach(() => {
    localStorage.clear();
    createTestingPinia({ stubActions: false });
    store = useStore();
    loadTranslations = vi.fn<(language: string) => Promise<Record<string, any>>>().mockResolvedValue({ global: {} });
  });

  it('should start with the first supported language and provide it', async () => {
    const composer = mountLanguage();
    await flushPromises();

    expect(loadTranslations).toHaveBeenCalledWith('en');
    expect(composer.setLocaleMessage).toHaveBeenCalledWith('en', { global: {} });
    expect(composer.locale.value).toBe('en');
    expect(localStorage.getItem('currentLanguage')).toBe('en');
    expect(document.querySelector('html')?.getAttribute('lang')).toBe('en');
    expect(provided.currentLanguage).toBe(composer.locale);
  });

  it('should not load the language the application already has', async () => {
    mountLanguage('en');
    await flushPromises();

    expect(loadTranslations).not.toHaveBeenCalled();
  });

  it('should change the language on request', async () => {
    const composer = mountLanguage('en');
    await flushPromises();

    await provided.changeLanguage!('yy');
    await nextTick();

    expect(loadTranslations).toHaveBeenCalledWith('yy');
    expect(composer.locale.value).toBe('yy');
    expect(localStorage.getItem('currentLanguage')).toBe('yy');
  });

  it('should load a language once', async () => {
    mountLanguage();
    await flushPromises();

    await provided.changeLanguage!('yy');
    await nextTick();
    await provided.changeLanguage!('en');
    await nextTick();

    expect(loadTranslations.mock.calls.map(([language]) => language)).toEqual(['en', 'yy']);
  });

  it('should take the language of the account when the user chose none', async () => {
    mountLanguage('en');
    await flushPromises();
    localStorage.clear();

    store.setAuthentication({ login: 'user', langKey: 'zz' } as any);
    await nextTick();
    await flushPromises();

    expect(loadTranslations).toHaveBeenCalledWith('zz');
  });

  it('should keep the language the user chose over the one of the account', async () => {
    localStorage.setItem('currentLanguage', 'en');
    mountLanguage('en');
    await flushPromises();

    store.setAuthentication({ login: 'user', langKey: 'zz' } as any);
    await nextTick();
    await flushPromises();

    expect(loadTranslations).not.toHaveBeenCalled();
  });
});
