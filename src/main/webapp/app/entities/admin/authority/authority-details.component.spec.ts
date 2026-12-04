import { type Mock, afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { reactive } from 'vue';
import { type RouteLocation } from 'vue-router';

import { type MountingOptions, flushPromises, shallowMount } from '@vue/test-utils';
import axios, { CanceledError } from 'axios';
import { createBootstrap } from 'bootstrap-vue-next';

import AlertService, { alertServiceKey } from '@/shared/alert/alert.service';
import { bButtonStub, bModalStub, routerLinkStub, triggerAll } from '@/testing/stubs';

import AuthorityDetails from './authority-details.vue';
import { type IAuthority } from './authority.model';
import { authorityServiceKey } from './authority.service';

type AuthorityDetailsComponentType = InstanceType<typeof AuthorityDetails>;

let route: Partial<RouteLocation>;
const routerGoMock = vi.fn();
const routerReplaceMock = vi.fn();
const routerPushMock = vi.fn();

vi.mock('vue-router', () => ({
  useRoute: () => route,
  useRouter: () => ({ go: routerGoMock, push: routerPushMock, replace: routerReplaceMock }),
}));

const authoritySample: IAuthority = {
  ...{
    name: '13e08196-c7f7-4f05-9df5-047fea2afaa7',
  },
  name: '572a7ecc-bf76-43f4-8026-46b42fba586d',
};
const authoritySampleWithRelationships = {
  ...authoritySample,
};

describe('Component Tests', () => {
  let alertService: AlertService;

  afterEach(() => {
    vi.resetAllMocks();
  });

  describe('Authority Management Detail Component', () => {
    let authorityServiceStub: Record<string, Mock>;
    let mountOptions: NonNullable<MountingOptions<AuthorityDetailsComponentType>['global']>;

    beforeEach(() => {
      route = {};
      authorityServiceStub = {
        find: vi.fn(),
        delete: vi.fn(),
      };

      alertService = new AlertService({
        i18n: { t: vi.fn() },
        toast: {
          create: vi.fn(),
        },
      });

      mountOptions = {
        stubs: {
          bModal: bModalStub,
          'b-button': bButtonStub,
          'font-awesome-icon': true,
          'router-link': routerLinkStub,
        },
        provide: {
          [alertServiceKey as symbol]: alertService,
          [authorityServiceKey as symbol]: () => authorityServiceStub,
        },
      };
    });

    describe('Navigate to details', () => {
      it('Should call load all on init', async () => {
        // GIVEN
        authorityServiceStub.find.mockResolvedValue(authoritySampleWithRelationships);
        route = {
          params: {
            authorityId: '' + '572a7ecc-bf76-43f4-8026-46b42fba586d',
          },
        };
        const wrapper = shallowMount(AuthorityDetails, { global: mountOptions });
        const comp = wrapper.vm;
        // WHEN
        await flushPromises();

        // THEN
        expect(comp.authority).toMatchObject(authoritySampleWithRelationships);
      });
    });

    describe('Previous state', () => {
      it('Should go previous state', async () => {
        authorityServiceStub.find.mockResolvedValue(authoritySample);
        const wrapper = shallowMount(AuthorityDetails, { global: mountOptions });
        const comp = wrapper.vm;
        await comp.$nextTick();

        comp.previousState();
        await comp.$nextTick();

        expect(routerGoMock).toHaveBeenCalledWith(-1);
      });
    });

    describe('Remove', () => {
      it('Should delete entity and navigate to list', async () => {
        authorityServiceStub.find.mockResolvedValue(authoritySample);
        route = {
          params: {
            authorityId: '' + '572a7ecc-bf76-43f4-8026-46b42fba586d',
          },
        };
        const wrapper = shallowMount(AuthorityDetails, { global: mountOptions });
        const comp = wrapper.vm;
        await comp.$nextTick();
        authorityServiceStub.delete.mockResolvedValue({});

        comp.prepareRemove(authoritySample);
        comp.removeAuthority();
        await flushPromises();

        expect(authorityServiceStub.delete).toHaveBeenCalledWith('572a7ecc-bf76-43f4-8026-46b42fba586d');
        expect(routerPushMock).toHaveBeenCalledWith({ name: 'Authority' });
      });
    });

    describe('Actions', () => {
      it('Should handle the actions of the details', async () => {
        // GIVEN
        authorityServiceStub.find.mockResolvedValue(authoritySample);
        authorityServiceStub.delete.mockResolvedValue({});
        route = {
          params: {
            authorityId: '' + '572a7ecc-bf76-43f4-8026-46b42fba586d',
          },
        };
        const wrapper = shallowMount(AuthorityDetails, { global: mountOptions });
        await flushPromises();

        // WHEN
        await triggerAll(wrapper, 'button, a', 'click');
        await flushPromises();

        // THEN
        expect(routerGoMock).toHaveBeenCalledWith(-1);
        expect(authorityServiceStub.delete).toHaveBeenCalledWith('572a7ecc-bf76-43f4-8026-46b42fba586d');
      });
    });

    describe('Route changes', () => {
      it('Should load again when the id of the route changes', async () => {
        // GIVEN
        authorityServiceStub.find.mockResolvedValue(authoritySample);
        route = reactive({ params: { authorityId: '123' } });
        shallowMount(AuthorityDetails, { global: mountOptions });
        await flushPromises();

        // WHEN
        route.params = { authorityId: '456' };
        await flushPromises();

        // THEN
        expect(authorityServiceStub.find.mock.calls.map(([id]) => id)).toEqual(['123', '456']);
        expect(authorityServiceStub.find.mock.calls[0][1].signal.aborted).toBe(true);
      });

      it('Should not show the error of an aborted load', async () => {
        // GIVEN
        authorityServiceStub.find.mockRejectedValue(new CanceledError());
        const showHttpError = vi.spyOn(alertService, 'showHttpError').mockImplementation(() => {});
        route = { params: { authorityId: '123' } };

        // WHEN
        shallowMount(AuthorityDetails, { global: mountOptions });
        await flushPromises();

        // THEN
        expect(showHttpError).not.toHaveBeenCalled();
      });
    });

    describe('Errors and defaults', () => {
      it('Should leave for the page not found when the entity does not exist', async () => {
        // GIVEN
        authorityServiceStub.find.mockRejectedValue({ response: { status: 404 } });
        const showHttpError = vi.spyOn(alertService, 'showHttpError').mockImplementation(() => {});
        route = { params: { authorityId: '' + '572a7ecc-bf76-43f4-8026-46b42fba586d' } };

        // WHEN
        shallowMount(AuthorityDetails, { global: mountOptions });
        await flushPromises();

        // THEN
        expect(routerReplaceMock).toHaveBeenCalledWith({ name: 'NotFound' });
        expect(showHttpError).not.toHaveBeenCalled();
      });

      it('Should show the error of a failed load', async () => {
        // GIVEN
        authorityServiceStub.find.mockRejectedValue({ response: { status: 500 } });
        const showHttpError = vi.spyOn(alertService, 'showHttpError').mockImplementation(() => {});
        route = {
          params: {
            authorityId: '' + '572a7ecc-bf76-43f4-8026-46b42fba586d',
          },
        };

        // WHEN
        shallowMount(AuthorityDetails, { global: mountOptions });
        await flushPromises();

        // THEN
        expect(showHttpError).toHaveBeenCalledWith({ status: 500 });
      });

      it('Should show the error of a failed removal', async () => {
        // GIVEN
        authorityServiceStub.find.mockResolvedValue(authoritySample);
        authorityServiceStub.delete.mockRejectedValue({ response: { status: 500 } });
        const showHttpError = vi.spyOn(alertService, 'showHttpError').mockImplementation(() => {});
        const wrapper = shallowMount(AuthorityDetails, { global: mountOptions });
        const comp = wrapper.vm;

        // WHEN
        comp.prepareRemove(authoritySample);
        await comp.removeAuthority();

        // THEN
        expect(showHttpError).toHaveBeenCalledWith({ status: 500 });
      });

      it('Should use the default service', async () => {
        // GIVEN
        const get = vi.spyOn(axios, 'get').mockResolvedValue({ data: authoritySample });
        route = {
          params: {
            authorityId: '' + '572a7ecc-bf76-43f4-8026-46b42fba586d',
          },
        };

        // WHEN
        const wrapper = shallowMount(AuthorityDetails, { global: { ...mountOptions, provide: {}, plugins: [createBootstrap()] } });
        await flushPromises();

        // THEN
        expect(wrapper.vm.authority).toMatchObject(authoritySample);
        expect(get).toHaveBeenCalled();
        get.mockRestore();
      });
    });
  });
});
