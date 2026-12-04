import { beforeEach, describe, expect, it, vi } from 'vitest';

import { type VueWrapper, flushPromises, shallowMount } from '@vue/test-utils';
import axios from 'axios';

import { formValues, setAllValues } from '@/testing/stubs';

import ResetPasswordInit from './reset-password-init.vue';

type ResetPasswordInitComponentType = InstanceType<typeof ResetPasswordInit>;

const axiosStub = {
  get: vi.spyOn(axios, 'get'),
  post: vi.spyOn(axios, 'post'),
};

describe('ResetPasswordInit Component', () => {
  let resetPasswordInit: ResetPasswordInitComponentType;
  let wrapper: VueWrapper<ResetPasswordInitComponentType>;

  beforeEach(() => {
    axiosStub.post.mockReset();
    wrapper = shallowMount(ResetPasswordInit, {});
    resetPasswordInit = wrapper.vm;
    resetPasswordInit.resetAccount = { email: 'user@example.com' };
  });

  it('should reset request be a success', async () => {
    // Given
    axiosStub.post.mockResolvedValue(undefined);

    // When
    await resetPasswordInit.requestReset();

    // Then
    expect(resetPasswordInit.success).toBeTruthy();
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
    await resetPasswordInit.requestReset();
    await resetPasswordInit.$nextTick();

    // Then
    expect(resetPasswordInit.success).toBe(false);
    expect(resetPasswordInit.error).toEqual('ERROR');
  });

  it('should show the errors of the form and request the reset', async () => {
    // GIVEN
    axiosStub.post.mockResolvedValue(undefined);

    // WHEN
    await setAllValues(wrapper, 'input', formValues);
    await wrapper.find('form').trigger('submit');
    await flushPromises();

    // THEN
    expect(axiosStub.post).toHaveBeenCalledWith('api/account/reset-password/init', 'jhi@pster.net', expect.anything());
    expect(resetPasswordInit.success).toBe(true);
  });
});
