import { beforeEach, describe, expect, it, vi } from 'vitest';
import { computed, ref } from 'vue';
import { type Router } from 'vue-router';

import { createTestingPinia } from '@pinia/testing';
import { type VueWrapper, flushPromises, shallowMount } from '@vue/test-utils';

import { accountServiceKey } from '@/account/account.service';
import { changeLanguageKey, currentAccountKey, currentLanguageKey, envProfilesKey } from '@/config/injection-keys';
import { createRouter } from '@/router';
import { slotsStub } from '@/testing/stubs';

import JhiNavbar from './navbar.vue';

type JhiNavbarComponentType = InstanceType<typeof JhiNavbar>;

const pinia = createTestingPinia({ stubActions: false });

// Two languages show the menu of the languages.
vi.mock('@/config/languages', () => ({
  default: () => ({ en: { name: 'English' }, fr: { name: 'Français' } }),
}));

describe('JhiNavbar', () => {
  let wrapper: VueWrapper<JhiNavbarComponentType>;
  let jhiNavbar: JhiNavbarComponentType;
  const authenticated = ref(false);
  const hasAnyAuthority = vi.fn<(authorities: string | string[]) => boolean>();
  const currentAccount = { authenticated, hasAnyAuthority };
  const accountService = {
    logout: vi.fn(() => {
      authenticated.value = false;
    }),
  };
  const changeLanguage = vi.fn();
  const activeProfiles = ref<string[]>([]);
  let router: Router;
  const stubs = {
    'font-awesome-icon': true,
    'b-navbar': slotsStub,
    'b-navbar-nav': slotsStub,
    'b-dropdown-item': slotsStub,
    'b-collapse': slotsStub,
    'b-nav-item': slotsStub,
    'b-nav-item-dropdown': slotsStub,
    'b-navbar-toggle': slotsStub,
    'b-navbar-brand': slotsStub,
  };

  beforeEach(() => {
    authenticated.value = false;
    hasAnyAuthority.mockReset();
    hasAnyAuthority.mockReturnValue(true);
    activeProfiles.value = [];
    router = createRouter();
    wrapper = shallowMount(JhiNavbar, {
      global: {
        plugins: [pinia, router],
        stubs,
        provide: {
          [currentLanguageKey as symbol]: computed(() => 'foo'),
          [changeLanguageKey as symbol]: changeLanguage,
          [accountServiceKey as symbol]: accountService,
          [currentAccountKey as symbol]: currentAccount,
          [envProfilesKey as symbol]: { activeProfiles, ribbonOnProfiles: ref('') },
        },
      },
    });
    jhiNavbar = wrapper.vm;
  });

  it('should not have user data set', () => {
    expect(jhiNavbar.authenticated).toBeFalsy();
    expect(jhiNavbar.openAPIEnabled).toBeFalsy();
    expect(jhiNavbar.inProduction).toBeFalsy();
  });

  it('should have user data set after authentication', () => {
    authenticated.value = true;

    expect(jhiNavbar.authenticated).toBeTruthy();
  });

  it('should have profile info set after info retrieved', () => {
    activeProfiles.value = ['prod', 'api-docs'];

    expect(jhiNavbar.openAPIEnabled).toBeTruthy();
    expect(jhiNavbar.inProduction).toBeTruthy();
  });

  it('should check the authorities of the current account', () => {
    hasAnyAuthority.mockReturnValue(false);

    expect(jhiNavbar.hasAnyAuthority('ROLE_ADMIN')).toBe(false);
    expect(hasAnyAuthority).toHaveBeenCalledWith('ROLE_ADMIN');
  });

  it('logout should clear credentials and return to the home page when no provider URL is returned', async () => {
    authenticated.value = true;
    await router.push('/forbidden');
    await flushPromises();

    await wrapper.find('#logout').trigger('click');
    await flushPromises();

    expect(jhiNavbar.authenticated).toBeFalsy();
    expect(router.currentRoute.value.path).toBe('/');
  });

  it('logout should stay at the home page', async () => {
    authenticated.value = true;
    await router.push('/');
    const routerPushSpy = vi.spyOn(router, 'push');

    await jhiNavbar.logout();

    expect(routerPushSpy).not.toHaveBeenCalled();
    expect(jhiNavbar.authenticated).toBeFalsy();
  });

  it('should determine active route', async () => {
    await router.push('/forbidden');

    expect(jhiNavbar.subIsActive('/titi')).toBeFalsy();
    expect(jhiNavbar.subIsActive('/forbidden')).toBeTruthy();
    expect(jhiNavbar.subIsActive(['/forbidden', 'forbidden'])).toBeTruthy();
  });

  it('should call translationService when changing language', () => {
    jhiNavbar.changeLanguage('fr');

    expect(changeLanguage).toHaveBeenCalled();
  });

  it('should check for correct language', () => {
    expect(jhiNavbar.isActiveLanguage('en')).toBeFalsy();
    expect(jhiNavbar.isActiveLanguage('foo')).toBeTruthy();
  });

  it('should render the menus of an authenticated user', async () => {
    authenticated.value = true;
    activeProfiles.value = ['api-docs'];
    await flushPromises();

    expect(wrapper.find('#entity-menu').exists()).toBe(true);
    expect(wrapper.find('#admin-menu').exists()).toBe(true);
    expect(wrapper.find('#logout').exists()).toBe(true);
    expect(wrapper.find('#login').exists()).toBe(false);

    expect(wrapper.find('[data-cy="language-en"]').text()).toBe('English');
    expect(wrapper.find('[data-cy="language-fr"]').text()).toBe('Français');
    // The items of the languages, after the content of the button.
    await wrapper.findAll('#languagesnavBarDropdown > div')[0].trigger('click');
    expect(changeLanguage).toHaveBeenCalledWith('en');
  });

  it('should default to the native language', () => {
    const language = vi.spyOn(navigator, 'language', 'get').mockReturnValue(undefined as unknown as string);
    const navbar = shallowMount(JhiNavbar, {
      global: {
        plugins: [pinia, router],
        stubs,
        provide: {
          [accountServiceKey as symbol]: accountService,
          [currentAccountKey as symbol]: currentAccount,
          [envProfilesKey as symbol]: { activeProfiles, ribbonOnProfiles: ref('') },
          [changeLanguageKey as symbol]: changeLanguage,
        },
      },
    });

    expect(navbar.vm.currentLanguage).toBe('en');
    language.mockRestore();
  });

  it('should log in from the menu of an anonymous user', async () => {
    authenticated.value = false;
    await flushPromises();

    expect(wrapper.find('#entity-menu').exists()).toBe(false);
    expect(wrapper.find('#login').attributes('to')).toBe('/login');
  });
});
