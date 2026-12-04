import { beforeEach, describe, expect, it } from 'vitest';
import { type Ref, ref } from 'vue';

import { RouterLinkStub, type VueWrapper, shallowMount } from '@vue/test-utils';

import { currentAccountKey } from '@/config/injection-keys';

import Home from './home.vue';

type HomeComponentType = InstanceType<typeof Home>;

describe('Home', () => {
  let home: HomeComponentType;
  let wrapper: VueWrapper<HomeComponentType>;
  let authenticated: Ref<boolean>;
  let currentUsername: Ref<string>;

  beforeEach(() => {
    authenticated = ref(false);
    currentUsername = ref('');
    wrapper = shallowMount(Home, {
      global: {
        stubs: {
          'router-link': RouterLinkStub,
        },
        provide: {
          [currentAccountKey as symbol]: { authenticated, username: currentUsername },
        },
      },
    });
    home = wrapper.vm;
  });

  it('should not have user data set', () => {
    expect(home.authenticated).toBeFalsy();
    expect(home.username).toBe('');
  });

  it('should have user data set after authentication', () => {
    authenticated.value = true;
    currentUsername.value = 'test';

    expect(home.authenticated).toBeTruthy();
    expect(home.username).toBe('test');
  });

  it('should link to the login page', () => {
    expect(wrapper.findAllComponents(RouterLinkStub).map(link => link.props('to'))).toContain('/login');
  });
});
