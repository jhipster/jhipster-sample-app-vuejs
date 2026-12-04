import { beforeEach, describe, expect, it, vi } from 'vitest';
import { type Ref, ref } from 'vue';
import { type RouteLocation } from 'vue-router';

import { type ComponentMountingOptions, shallowMount } from '@vue/test-utils';

import { currentAccountKey } from '@/config/injection-keys';

import Error from './error.vue';

type ErrorComponentType = InstanceType<typeof Error>;

let route: Partial<RouteLocation>;

const routerPush = vi.fn();
vi.mock('vue-router', () => ({
  useRoute: () => route,
  useRouter: () => ({ push: routerPush }),
}));

const customErrorMsg = 'An error occurred.';

describe('Error component', () => {
  let error: ErrorComponentType;
  let authenticated: Ref<boolean>;
  let mountOptions: ComponentMountingOptions<typeof Error>;

  beforeEach(() => {
    route = {};
    authenticated = ref(false);
    routerPush.mockReset();
    mountOptions = {
      global: {
        provide: {
          [currentAccountKey as symbol]: { authenticated },
        },
      },
    };
  });

  it('should have retrieve custom error on routing', () => {
    route = {
      path: '/custom-error',
      name: 'CustomMessage',
      meta: { errorMessage: customErrorMsg },
    };
    const wrapper = shallowMount(Error, mountOptions);
    error = wrapper.vm;

    expect(error.errorMessage).toBe(customErrorMsg);
    expect(error.error403).toBeFalsy();
    expect(error.error404).toBeFalsy();
    expect(routerPush).not.toHaveBeenCalled();
  });

  it('should have set forbidden error on routing', () => {
    route = {
      meta: { error403: true },
    };
    const wrapper = shallowMount(Error, mountOptions);
    error = wrapper.vm;

    expect(error.errorMessage).toBeNull();
    expect(error.error403).toBeTruthy();
    expect(error.error404).toBeFalsy();
    expect(routerPush).toHaveBeenCalledWith('/login');
  });

  it('should have set not found error on routing', () => {
    route = {
      meta: { error404: true },
    };
    const wrapper = shallowMount(Error, mountOptions);
    error = wrapper.vm;

    expect(error.errorMessage).toBeNull();
    expect(error.error403).toBeFalsy();
    expect(error.error404).toBeTruthy();
    expect(routerPush).not.toHaveBeenCalled();
  });

  it('should have set default on no error', () => {
    const wrapper = shallowMount(Error, mountOptions);
    error = wrapper.vm;

    expect(error.errorMessage).toBeNull();
    expect(error.error403).toBeFalsy();
    expect(error.error404).toBeFalsy();
    expect(routerPush).not.toHaveBeenCalled();
  });
});
