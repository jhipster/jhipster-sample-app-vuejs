import { type Mock, afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { reactive, ref } from 'vue';
import { type RouteLocation } from 'vue-router';

import { type MountingOptions, flushPromises, shallowMount } from '@vue/test-utils';
import axios, { CanceledError } from 'axios';
import { createBootstrap } from 'bootstrap-vue-next';

import { currentAccountKey } from '@/config/injection-keys';
import AlertService, { alertServiceKey } from '@/shared/alert/alert.service';
import { bButtonStub, bModalStub, routerLinkStub, triggerAll } from '@/testing/stubs';

import UserManagementDetails from './user-management-details.vue';
import { type IUserManagement } from './user-management.model';
import { userManagementServiceKey } from './user-management.service';

type UserManagementDetailsComponentType = InstanceType<typeof UserManagementDetails>;

let route: Partial<RouteLocation>;
const routerGoMock = vi.fn();
const routerReplaceMock = vi.fn();
const routerPushMock = vi.fn();

vi.mock('vue-router', () => ({
  useRoute: () => route,
  useRouter: () => ({ go: routerGoMock, push: routerPushMock, replace: routerReplaceMock }),
}));

const userManagementSample: IUserManagement = {
  ...{
    id: 26558,
    login: 'Brisa72',
    firstName: 'Lorena',
    lastName: 'Bode',
    email: 'Rylan_Altenwerth65@hotmail.com',
    activated: false,
    langKey: 'en',
    imageUrl: 'as vastly than',
    createdBy: 'out absentmindedly',
    createdDate: '2019-12-21T16:41',
    lastModifiedBy: 'but sour sympathetically',
    lastModifiedDate: '2019-12-21T12:35',
  },
  login: 'Ozella.Kertzmann',
};
const authorityOption = { name: '572a7ecc-bf76-43f4-8026-46b42fba586d' };
const userManagementSampleWithRelationships = {
  ...userManagementSample,
  authorities: [authorityOption, { name: 'c56c1cf7-aca8-48fe-ad81-eeebbf872cb1' }],
};

describe('Component Tests', () => {
  let alertService: AlertService;

  afterEach(() => {
    vi.resetAllMocks();
  });

  describe('UserManagement Management Detail Component', () => {
    let userManagementServiceStub: Record<string, Mock>;
    let mountOptions: NonNullable<MountingOptions<UserManagementDetailsComponentType>['global']>;

    beforeEach(() => {
      route = {};
      userManagementServiceStub = {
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
          [userManagementServiceKey as symbol]: () => userManagementServiceStub,
          [currentAccountKey as symbol]: { username: ref('admin') },
        },
      };
    });

    describe('Navigate to details', () => {
      it('Should call load all on init', async () => {
        // GIVEN
        userManagementServiceStub.find.mockResolvedValue(userManagementSampleWithRelationships);
        route = {
          params: {
            userManagementId: '' + 'Ozella.Kertzmann',
          },
        };
        const wrapper = shallowMount(UserManagementDetails, { global: mountOptions });
        const comp = wrapper.vm;
        // WHEN
        await flushPromises();

        // THEN
        expect(comp.userManagement).toMatchObject(userManagementSampleWithRelationships);
      });
    });

    describe('Previous state', () => {
      it('Should go previous state', async () => {
        userManagementServiceStub.find.mockResolvedValue(userManagementSample);
        const wrapper = shallowMount(UserManagementDetails, { global: mountOptions });
        const comp = wrapper.vm;
        await comp.$nextTick();

        comp.previousState();
        await comp.$nextTick();

        expect(routerGoMock).toHaveBeenCalledWith(-1);
      });
    });

    describe('Remove', () => {
      it('Should delete entity and navigate to list', async () => {
        userManagementServiceStub.find.mockResolvedValue(userManagementSample);
        route = {
          params: {
            userManagementId: '' + 'Ozella.Kertzmann',
          },
        };
        const wrapper = shallowMount(UserManagementDetails, { global: mountOptions });
        const comp = wrapper.vm;
        await comp.$nextTick();
        userManagementServiceStub.delete.mockResolvedValue({});

        comp.prepareRemove(userManagementSample);
        comp.removeUserManagement();
        await flushPromises();

        expect(userManagementServiceStub.delete).toHaveBeenCalledWith('Ozella.Kertzmann');
        expect(routerPushMock).toHaveBeenCalledWith({ name: 'UserManagement' });
      });
    });

    describe('Actions', () => {
      it('Should handle the actions of the details', async () => {
        // GIVEN
        userManagementServiceStub.find.mockResolvedValue(userManagementSample);
        userManagementServiceStub.delete.mockResolvedValue({});
        route = {
          params: {
            userManagementId: '' + 'Ozella.Kertzmann',
          },
        };
        const wrapper = shallowMount(UserManagementDetails, { global: mountOptions });
        await flushPromises();

        // WHEN
        await triggerAll(wrapper, 'button, a', 'click');
        await flushPromises();

        // THEN
        expect(routerGoMock).toHaveBeenCalledWith(-1);
        expect(userManagementServiceStub.delete).toHaveBeenCalledWith('Ozella.Kertzmann');
      });
    });

    describe('Route changes', () => {
      it('Should load again when the id of the route changes', async () => {
        // GIVEN
        userManagementServiceStub.find.mockResolvedValue(userManagementSample);
        route = reactive({ params: { userManagementId: '123' } });
        shallowMount(UserManagementDetails, { global: mountOptions });
        await flushPromises();

        // WHEN
        route.params = { userManagementId: '456' };
        await flushPromises();

        // THEN
        expect(userManagementServiceStub.find.mock.calls.map(([id]) => id)).toEqual(['123', '456']);
        expect(userManagementServiceStub.find.mock.calls[0][1].signal.aborted).toBe(true);
      });

      it('Should not show the error of an aborted load', async () => {
        // GIVEN
        userManagementServiceStub.find.mockRejectedValue(new CanceledError());
        const showHttpError = vi.spyOn(alertService, 'showHttpError').mockImplementation(() => {});
        route = { params: { userManagementId: '123' } };

        // WHEN
        shallowMount(UserManagementDetails, { global: mountOptions });
        await flushPromises();

        // THEN
        expect(showHttpError).not.toHaveBeenCalled();
      });
    });

    describe('Errors and defaults', () => {
      it('Should leave for the page not found when the entity does not exist', async () => {
        // GIVEN
        userManagementServiceStub.find.mockRejectedValue({ response: { status: 404 } });
        const showHttpError = vi.spyOn(alertService, 'showHttpError').mockImplementation(() => {});
        route = { params: { userManagementId: '' + 'Ozella.Kertzmann' } };

        // WHEN
        shallowMount(UserManagementDetails, { global: mountOptions });
        await flushPromises();

        // THEN
        expect(routerReplaceMock).toHaveBeenCalledWith({ name: 'NotFound' });
        expect(showHttpError).not.toHaveBeenCalled();
      });

      it('Should show the error of a failed load', async () => {
        // GIVEN
        userManagementServiceStub.find.mockRejectedValue({ response: { status: 500 } });
        const showHttpError = vi.spyOn(alertService, 'showHttpError').mockImplementation(() => {});
        route = {
          params: {
            userManagementId: '' + 'Ozella.Kertzmann',
          },
        };

        // WHEN
        shallowMount(UserManagementDetails, { global: mountOptions });
        await flushPromises();

        // THEN
        expect(showHttpError).toHaveBeenCalledWith({ status: 500 });
      });

      it('Should show the error of a failed removal', async () => {
        // GIVEN
        userManagementServiceStub.find.mockResolvedValue(userManagementSample);
        userManagementServiceStub.delete.mockRejectedValue({ response: { status: 500 } });
        const showHttpError = vi.spyOn(alertService, 'showHttpError').mockImplementation(() => {});
        const wrapper = shallowMount(UserManagementDetails, { global: mountOptions });
        const comp = wrapper.vm;

        // WHEN
        comp.prepareRemove(userManagementSample);
        await comp.removeUserManagement();

        // THEN
        expect(showHttpError).toHaveBeenCalledWith({ status: 500 });
      });

      it('Should use the default service', async () => {
        // GIVEN
        const get = vi.spyOn(axios, 'get').mockResolvedValue({ data: userManagementSample });
        route = {
          params: {
            userManagementId: '' + 'Ozella.Kertzmann',
          },
        };

        // WHEN
        const wrapper = shallowMount(UserManagementDetails, {
          global: { ...mountOptions, provide: { [currentAccountKey as symbol]: { username: ref('admin') } }, plugins: [createBootstrap()] },
        });
        await flushPromises();

        // THEN
        expect(wrapper.vm.userManagement).toMatchObject(userManagementSample);
        expect(get).toHaveBeenCalled();
        get.mockRestore();
      });
    });
  });
});
