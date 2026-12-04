import { beforeEach, describe, expect, it, vi } from 'vitest';
import { computed } from 'vue';

import { createTestingPinia } from '@pinia/testing';
import { type VueWrapper, flushPromises, shallowMount } from '@vue/test-utils';
import axios from 'axios';

import { currentAccountKey } from '@/config/injection-keys';
import { formValues, setAllValues } from '@/testing/stubs';

import ChangePassword from './change-password.vue';

type ChangePasswordComponentType = InstanceType<typeof ChangePassword>;

const pinia = createTestingPinia();

const axiosStub = {
  get: vi.spyOn(axios, 'get'),
  post: vi.spyOn(axios, 'post'),
};

describe('ChangePassword Component', () => {
  let changePassword: ChangePasswordComponentType;
  let wrapper: VueWrapper<ChangePasswordComponentType>;

  beforeEach(() => {
    axiosStub.get.mockResolvedValue({});
    axiosStub.post.mockReset();

    wrapper = shallowMount(ChangePassword, {
      global: {
        plugins: [pinia],
        provide: {
          [currentAccountKey as symbol]: { username: computed(() => 'username') },
        },
      },
    });
    changePassword = wrapper.vm;
  });

  it('should mark a field as invalid only once it is touched', async () => {
    // GIVEN
    const currentPassword = wrapper.find('#currentPassword');
    expect(currentPassword.classes()).not.toContain('is-invalid');
    expect(currentPassword.classes()).not.toContain('is-valid');
    expect(currentPassword.classes()).not.toContain('is-touched');

    // WHEN
    await currentPassword.trigger('blur');

    // THEN
    expect(currentPassword.classes()).toContain('is-invalid');
    expect(currentPassword.classes()).toContain('is-touched');

    // WHEN
    await currentPassword.setValue('password1');

    // THEN
    expect(currentPassword.classes()).toContain('is-valid');
  });

  it('should not send passwords that do not match', async () => {
    // GIVEN
    changePassword.resetPassword = { currentPassword: 'password1', newPassword: 'password1', confirmPassword: 'password2' };
    await changePassword.$nextTick();
    // WHEN
    changePassword.changePassword();
    await changePassword.$nextTick();
    // THEN
    expect(axiosStub.post).not.toHaveBeenCalled();
    expect(wrapper.find('#confirmPassword').classes()).toContain('is-invalid');
    expect(changePassword.error).toBeNull();
    expect(changePassword.success).toBeNull();
  });

  it('should call Auth.changePassword when passwords match and set success to OK upon success', async () => {
    // GIVEN
    changePassword.resetPassword = { currentPassword: 'password1', newPassword: 'password1', confirmPassword: 'password1' };
    axiosStub.post.mockResolvedValue({});
    await changePassword.$nextTick();

    // WHEN
    changePassword.changePassword();
    await changePassword.$nextTick();

    // THEN
    expect(axiosStub.post).toHaveBeenCalledWith('api/account/change-password', {
      currentPassword: 'password1',
      newPassword: 'password1',
    });

    expect(changePassword.error).toBeNull();
    expect(changePassword.success).toBe('OK');
  });

  it('should notify of error if change password fails', async () => {
    // GIVEN
    changePassword.resetPassword = { currentPassword: 'password1', newPassword: 'password1', confirmPassword: 'password1' };
    axiosStub.post.mockRejectedValue({});
    await changePassword.$nextTick();

    // WHEN
    changePassword.changePassword();
    await changePassword.$nextTick();

    // THEN
    expect(changePassword.success).toBeNull();
    await changePassword.$nextTick();
    expect(changePassword.error).toBe('ERROR');
  });

  it('should show the errors of the form and change the password', async () => {
    // GIVEN
    axiosStub.post.mockResolvedValue({});

    // WHEN
    await setAllValues(wrapper, 'input', formValues);
    await wrapper.find('form').trigger('submit');
    await flushPromises();

    // THEN
    expect(wrapper.find('#password-title').exists()).toBe(true);
    expect(axiosStub.post).toHaveBeenCalledWith('api/account/change-password', {
      currentPassword: 'jhi@pster.net',
      newPassword: 'jhi@pster.net',
    });
    expect(changePassword.success).toBe('OK');
  });
});
