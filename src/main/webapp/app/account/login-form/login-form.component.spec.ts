import { beforeEach, describe, expect, it, vi } from 'vitest';
import { type ComponentPublicInstance } from 'vue';
import { type RouteLocation } from 'vue-router';

import { createTestingPinia } from '@pinia/testing';
import { type MountingOptions, type VueWrapper, flushPromises, shallowMount } from '@vue/test-utils';
import axios from 'axios';

import { AUTHENTICATION_TOKEN_KEY } from '@/shared/jhipster/constants';
import { useStore } from '@/stores';
import { bAlertStub, bFormStub, slotsStub } from '@/testing/stubs';
import AccountService, { accountServiceKey } from '../account.service';

import LoginForm from './login-form.vue';

type LoginFormComponentType = InstanceType<typeof LoginForm>;

let route: Partial<RouteLocation>;
const routerReplaceMock = vi.fn();
vi.mock('vue-router', () => ({
  useRoute: () => route,
  useRouter: () => ({ replace: routerReplaceMock }),
}));

const axiosStub = {
  get: vi.spyOn(axios, 'get'),
  post: vi.spyOn(axios, 'post'),
};

describe('LoginForm Component', () => {
  let wrapper: VueWrapper<LoginFormComponentType>;
  let loginForm: LoginFormComponentType;
  let globalOptions: MountingOptions<LoginFormComponentType>['global'];

  beforeEach(() => {
    route = { query: {} };
    routerReplaceMock.mockReset();
    axiosStub.get.mockResolvedValue({});
    axiosStub.post.mockReset();

    const pinia = createTestingPinia();
    const store = useStore();

    globalOptions = {
      stubs: {
        'b-alert': bAlertStub,
        'b-button': slotsStub,
        'b-form': bFormStub,
        'b-form-input': slotsStub,
        'b-form-group': slotsStub,
        'b-form-checkbox': slotsStub,
        'b-link': slotsStub,
      },
      plugins: [pinia],
      provide: {
        [accountServiceKey as symbol]: new AccountService(store),
      },
    };
    wrapper = shallowMount(LoginForm, { global: globalOptions });

    loginForm = wrapper.vm;
  });

  it('should not tell that a session expired by default', () => {
    expect(loginForm.sessionExpired).toBe(false);
    expect(wrapper.find('[data-cy="sessionExpired"]').exists()).toBe(false);
  });

  it('should tell that the session expired when the navigation says it', () => {
    window.history.replaceState({ ...window.history.state, sessionExpired: true }, '');
    try {
      const expired = shallowMount(LoginForm, { global: globalOptions });
      expect(expired.vm.sessionExpired).toBe(true);
      expect(expired.find('[data-cy="sessionExpired"]').exists()).toBe(true);
      // Told once: a reload of the login does not tell it again.
      expect(window.history.state?.sessionExpired).toBeUndefined();
    } finally {
      window.history.replaceState({ ...window.history.state, sessionExpired: undefined }, '');
    }
  });

  it('should not authenticate without a login or a password', async () => {
    // WHEN
    await loginForm.doLogin();

    // THEN
    expect(axiosStub.post).not.toHaveBeenCalled();
    expect(loginForm.submitted).toBe(true);
    expect(loginForm.authenticationError).toBe(false);
  });

  it('should not store token if authentication is KO', async () => {
    // GIVEN
    loginForm.login = 'login';
    loginForm.password = 'pwd';
    loginForm.rememberMe = true;
    axiosStub.post.mockRejectedValue(new Error());

    // WHEN
    loginForm.doLogin();
    await loginForm.$nextTick();

    // THEN
    expect(axiosStub.post).toHaveBeenCalledWith('api/authenticate', {
      username: 'login',
      password: 'pwd',
      rememberMe: true,
    });
    await loginForm.$nextTick();
    expect(loginForm.authenticationError).toBeTruthy();
  });

  it('should store token if authentication is OK', async () => {
    // GIVEN
    loginForm.login = 'login';
    loginForm.password = 'pwd';
    loginForm.rememberMe = true;
    const jwtSecret = 'jwt-secret';
    axiosStub.post.mockResolvedValue({ headers: { authorization: `Bearer ${jwtSecret}` } });

    // WHEN
    loginForm.doLogin();
    await loginForm.$nextTick();

    // THEN
    expect(axiosStub.post).toHaveBeenCalledWith('api/authenticate', {
      username: 'login',
      password: 'pwd',
      rememberMe: true,
    });

    expect(loginForm.authenticationError).toBeFalsy();
    expect(localStorage.getItem(AUTHENTICATION_TOKEN_KEY)).toEqual(jwtSecret);
  });

  it('should store token if authentication is OK in session', async () => {
    // GIVEN
    loginForm.login = 'login';
    loginForm.password = 'pwd';
    loginForm.rememberMe = false;
    const jwtSecret = 'jwt-secret';
    axiosStub.post.mockResolvedValue({ headers: { authorization: `Bearer ${jwtSecret}` } });

    // WHEN
    loginForm.doLogin();
    await loginForm.$nextTick();

    // THEN
    expect(axiosStub.post).toHaveBeenCalledWith('api/authenticate', {
      username: 'login',
      password: 'pwd',
      rememberMe: false,
    });

    expect(loginForm.authenticationError).toBeFalsy();
    expect(sessionStorage.getItem(AUTHENTICATION_TOKEN_KEY)).toEqual(jwtSecret);
  });

  it('should log in with the values of the form', async () => {
    // GIVEN
    axiosStub.post.mockRejectedValue(new Error());

    // WHEN
    wrapper.findComponent<ComponentPublicInstance>('#username').vm.$emit('update:modelValue', 'login');
    wrapper.findComponent<ComponentPublicInstance>('#password').vm.$emit('update:modelValue', 'pwd');
    wrapper.findComponent<ComponentPublicInstance>('#rememberMe').vm.$emit('update:modelValue', false);
    await wrapper.find('form').trigger('submit');
    await flushPromises();

    // THEN
    expect(loginForm.login).toBe('login');
    expect(loginForm.password).toBe('pwd');
    expect(loginForm.rememberMe).toBe(false);
    expect(axiosStub.post).toHaveBeenCalled();
  });

  describe('once signed in', () => {
    beforeEach(() => {
      axiosStub.post.mockResolvedValue({ headers: {} });
      loginForm.login = 'login';
      loginForm.password = 'pwd';
    });

    it('should go back to the page it came from', async () => {
      route.query = { redirect: '/admin/health' };

      await loginForm.doLogin();

      expect(routerReplaceMock).toHaveBeenCalledWith('/admin/health');
    });

    it('should go home without a page to go back to', async () => {
      await loginForm.doLogin();

      expect(routerReplaceMock).toHaveBeenCalledWith('/');
    });

    it('should go home instead of leaving the application', async () => {
      route.query = { redirect: '//example.com' };

      await loginForm.doLogin();

      expect(routerReplaceMock).toHaveBeenCalledWith('/');
    });
  });
});
