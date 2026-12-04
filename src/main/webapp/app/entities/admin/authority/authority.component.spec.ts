import { type Mock, beforeEach, describe, expect, it, vi } from 'vitest';

import { type MountingOptions, flushPromises, shallowMount } from '@vue/test-utils';
import axios from 'axios';
import { createBootstrap } from 'bootstrap-vue-next';

import AlertService, { alertServiceKey } from '@/shared/alert/alert.service';
import { bButtonStub, bModalStub, routerLinkStub, triggerAll } from '@/testing/stubs';

import { type IAuthority } from './authority.model';
import { authorityServiceKey } from './authority.service';
import Authority from './authority.vue';

const authoritySample: IAuthority = {
  ...{
    name: '13e08196-c7f7-4f05-9df5-047fea2afaa7',
  },
  name: '572a7ecc-bf76-43f4-8026-46b42fba586d',
};
const authoritySampleWithRelationships = {
  ...authoritySample,
};

type AuthorityComponentType = InstanceType<typeof Authority>;

describe('Component Tests', () => {
  let alertService: AlertService;

  describe('Authority Management Component', () => {
    let authorityServiceStub: Record<string, Mock>;
    let mountOptions: NonNullable<MountingOptions<AuthorityComponentType>['global']>;

    beforeEach(async () => {
      authorityServiceStub = {
        retrieve: vi.fn(),
        delete: vi.fn(),
      };
      authorityServiceStub.retrieve.mockResolvedValue({ headers: {} });

      alertService = new AlertService({
        i18n: { t: vi.fn() },
        toast: {
          create: vi.fn(),
        },
      });

      mountOptions = {
        stubs: {
          bModal: bModalStub,
          'font-awesome-icon': true,
          'b-button': bButtonStub,
          'router-link': routerLinkStub,
        },
        provide: {
          [alertServiceKey as symbol]: alertService,
          [authorityServiceKey as symbol]: () => authorityServiceStub,
        },
      };
    });

    describe('Mount', () => {
      it('Should call load all on init', async () => {
        // GIVEN
        authorityServiceStub.retrieve.mockResolvedValue({ headers: {}, data: [authoritySampleWithRelationships] });

        // WHEN
        const wrapper = shallowMount(Authority, { global: mountOptions });
        const comp = wrapper.vm;
        await flushPromises();

        // THEN
        expect(authorityServiceStub.retrieve).toHaveBeenCalledOnce();
        expect(comp.authorities[0]).toEqual(expect.objectContaining({ name: '572a7ecc-bf76-43f4-8026-46b42fba586d' }));
      });
    });
    describe('Handles', () => {
      let comp: AuthorityComponentType;

      beforeEach(async () => {
        const wrapper = shallowMount(Authority, { global: mountOptions });
        comp = wrapper.vm;
        await comp.$nextTick();
        authorityServiceStub.retrieve.mockReset();
        authorityServiceStub.retrieve.mockResolvedValue({ headers: {}, data: [] });
      });

      it('Should call delete service on confirmDelete', async () => {
        // GIVEN
        authorityServiceStub.delete.mockResolvedValue({});

        // WHEN
        comp.prepareRemove({ name: '572a7ecc-bf76-43f4-8026-46b42fba586d' });

        comp.removeAuthority();
        await comp.$nextTick(); // clear components

        // THEN
        expect(authorityServiceStub.delete).toHaveBeenCalled();

        // THEN
        await comp.$nextTick(); // handle component clear watch
        expect(authorityServiceStub.retrieve).toHaveBeenCalledTimes(1);
      });
    });

    describe('Actions', () => {
      it('Should handle the actions of the list', async () => {
        // GIVEN
        authorityServiceStub.retrieve.mockResolvedValue({ headers: {}, data: [authoritySample] });
        authorityServiceStub.delete.mockResolvedValue({});
        const wrapper = shallowMount(Authority, { global: mountOptions });
        await flushPromises();

        // WHEN
        await triggerAll(wrapper, 'button, th, a', 'click');
        await flushPromises();

        // THEN
        expect(authorityServiceStub.retrieve.mock.calls.length).toBeGreaterThan(1);
        // The last entity of the list is deleted.
        expect(authorityServiceStub.delete).toHaveBeenCalledWith('572a7ecc-bf76-43f4-8026-46b42fba586d');
      });
    });

    describe('Errors and defaults', () => {
      it('Should show the error of a failed load', async () => {
        // GIVEN
        authorityServiceStub.retrieve.mockRejectedValue({ response: { status: 500 } });
        const showHttpError = vi.spyOn(alertService, 'showHttpError').mockImplementation(() => {});

        // WHEN
        shallowMount(Authority, { global: mountOptions });
        await flushPromises();

        // THEN
        expect(showHttpError).toHaveBeenCalledWith({ status: 500 });
      });

      it('Should use the default service', async () => {
        // GIVEN
        const get = vi.spyOn(axios, 'get').mockResolvedValue({ headers: {}, data: [] });

        // WHEN
        const wrapper = shallowMount(Authority, {
          global: { ...mountOptions, provide: {}, plugins: [...(mountOptions?.plugins ?? []), createBootstrap()] },
        });
        await flushPromises();

        // THEN
        expect(wrapper.vm.authorities).toEqual([]);
        expect(get).toHaveBeenCalled();
        get.mockRestore();
      });
    });
  });
});
