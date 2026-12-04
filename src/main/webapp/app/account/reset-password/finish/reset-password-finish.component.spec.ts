import { beforeEach, describe, expect, it, vi } from 'vitest';

import { RouterLinkStub, flushPromises, shallowMount } from '@vue/test-utils';
import axios from 'axios';

import { formValues, setAllValues } from '@/testing/stubs';

import ResetPasswordFinish from './reset-password-finish.vue';

type ResetPasswordFinishComponentType = InstanceType<typeof ResetPasswordFinish>;

const route: { query: { key?: string } } = { query: {} };

vi.mock('vue-router', () => ({
  useRoute: () => route,
}));

const axiosStub = {
  get: vi.spyOn(axios, 'get'),
  post: vi.spyOn(axios, 'post'),
};

describe('ResetPasswordFinish Component', () => {
  let resetPasswordFinish: ResetPasswordFinishComponentType;

  beforeEach(async () => {
    axiosStub.post.mockReset();
    const wrapper = shallowMount(ResetPasswordFinish, {
      global: {
        stubs: { 'router-link': RouterLinkStub },
      },
    });
    resetPasswordFinish = wrapper.vm;
    resetPasswordFinish.resetAccount = { newPassword: 'password1', confirmPassword: 'password1' };
    await resetPasswordFinish.$nextTick();
  });

  it('should reset finish be a success', async () => {
    // Given
    axiosStub.post.mockResolvedValue(undefined);

    // When
    await resetPasswordFinish.finishReset();

    // Then
    expect(resetPasswordFinish.success).toBeTruthy();
  });

  it('should reset request fail as an error', async () => {
    // Given
    axiosStub.post.mockRejectedValue({
      response: {
        status: null,
        data: {
          type: null,
        },
      },
    });

    // When
    await resetPasswordFinish.finishReset();
    await resetPasswordFinish.$nextTick();

    // Then
    expect(resetPasswordFinish.success).toBeNull();
    expect(resetPasswordFinish.error).toEqual('ERROR');
  });

  it('should show the errors of the form and reset the password with the key of the route', async () => {
    // GIVEN
    axiosStub.post.mockResolvedValue(undefined);
    route.query.key = 'a-key';
    const wrapper = shallowMount(ResetPasswordFinish, {
      global: {
        stubs: { 'router-link': RouterLinkStub },
      },
    });

    // WHEN
    await setAllValues(wrapper, 'input', formValues);
    await wrapper.find('input').setValue('another-password');
    await wrapper.find('form').trigger('submit');
    expect(axiosStub.post).not.toHaveBeenCalled();
    await setAllValues(wrapper, 'input', ['jhi@pster.net']);
    await wrapper.find('form').trigger('submit');
    await flushPromises();

    // THEN
    expect(axiosStub.post).toHaveBeenCalledWith('api/account/reset-password/finish', { key: 'a-key', newPassword: 'jhi@pster.net' });
    expect(wrapper.vm.success).toBe('OK');
    expect(wrapper.findComponent(RouterLinkStub).props('to')).toBe('/login');
    route.query = {};
  });
});
