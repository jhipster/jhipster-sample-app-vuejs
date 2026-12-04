import { beforeEach, describe, expect, it, vi } from 'vitest';
import { defineComponent, h } from 'vue';

import { flushPromises, shallowMount } from '@vue/test-utils';
import axios from 'axios';

import { healthEndpoint, toHealthChecks } from '@/shared/jhipster/health';
import { type HealthCheck } from '@/shared/jhipster/health.model';

import HealthService, { healthServiceKey } from './health.service';
import Health from './health.vue';

type HealthComponentType = InstanceType<typeof Health>;

vi.mock('@/shared/jhipster/health', () => ({ healthEndpoint: 'health', toHealthChecks: vi.fn() }));

const healthResponse = { response: 'of the backend' };
const checks: HealthCheck[] = [{ id: 'db', label: { text: 'Database' }, status: { text: 'UP' }, healthy: true }];

const axiosStub = {
  get: vi.spyOn(axios, 'get'),
};

describe('Health Component', () => {
  let health: HealthComponentType;

  beforeEach(() => {
    vi.mocked(toHealthChecks).mockReturnValue(checks);
    axiosStub.get.mockResolvedValue({ data: healthResponse });
    const wrapper = shallowMount(Health, {
      global: {
        stubs: {
          bModal: true,
          'font-awesome-icon': true,
          'health-modal': true,
        },
        provide: {
          [healthServiceKey as symbol]: new HealthService(),
        },
      },
    });
    health = wrapper.vm;
  });

  describe('refresh', () => {
    it('should call refresh on init', async () => {
      // GIVEN
      axiosStub.get.mockResolvedValue({ data: healthResponse });

      // WHEN
      health.refresh();
      await health.$nextTick();

      // THEN
      expect(axiosStub.get).toHaveBeenCalledWith(healthEndpoint, expect.anything());
      await vi.waitFor(() => expect(health.updatingHealth).toEqual(false));
    });
    it('should stop updating when the request fails', async () => {
      // GIVEN
      axiosStub.get.mockRejectedValue({});

      // WHEN
      health.refresh();
      await health.$nextTick();

      // THEN
      expect(axiosStub.get).toHaveBeenCalledWith(healthEndpoint, expect.anything());
      await vi.waitFor(() => expect(health.updatingHealth).toEqual(false));
    });
    it('should show the checks of the response', async () => {
      // GIVEN
      axiosStub.get.mockResolvedValue({ data: healthResponse });

      // WHEN
      health.refresh();
      await vi.waitFor(() => expect(health.updatingHealth).toEqual(false));

      // THEN
      expect(toHealthChecks).toHaveBeenCalledWith(healthResponse);
      expect(health.checks).toEqual(checks);
    });
  });
});

describe('Health view', () => {
  const show = vi.fn();
  const modalStub = defineComponent({
    setup(_props, { slots }) {
      return () => h('div', [slots.title?.(), slots.default?.()]);
    },
    methods: {
      show,
    },
  });

  it('should list the checks of the response and show the details of a check', async () => {
    // GIVEN
    const check: HealthCheck = {
      id: 'check',
      label: { text: 'Check' },
      status: { text: 'UP' },
      healthy: true,
      details: [{ key: 'key', value: 'value' }],
    };
    vi.mocked(toHealthChecks).mockReturnValue(checks);
    const get = vi.spyOn(axios, 'get').mockResolvedValue({ data: healthResponse });
    get.mockClear();
    const wrapper = shallowMount(Health, {
      global: {
        stubs: { bModal: modalStub, 'font-awesome-icon': true, 'health-modal': true },
      },
    });
    await flushPromises();

    // WHEN
    await wrapper.find('button').trigger('click');
    await flushPromises();
    wrapper.vm.showHealth(check);
    await wrapper.vm.$nextTick();

    // THEN
    expect(get).toHaveBeenCalledTimes(2);
    expect(wrapper.vm.checks).toEqual(checks);
    expect(show).toHaveBeenCalledTimes(1);
    expect(wrapper.vm.currentCheck).toEqual(check);
    expect(wrapper.find('#showHealthLabel').exists()).toBe(true);
  });
});
