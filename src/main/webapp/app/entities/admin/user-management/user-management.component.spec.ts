import { type Mock, beforeEach, describe, expect, it, vi } from 'vitest';
import { ref } from 'vue';
import { type Router, createMemoryHistory, createRouter } from 'vue-router';

import { type MountingOptions, flushPromises, shallowMount } from '@vue/test-utils';
import axios from 'axios';
import { createBootstrap } from 'bootstrap-vue-next';

import JhiSortHeader from '@/components/jhi-sort-header.vue';
import { currentAccountKey } from '@/config/injection-keys';
import AlertService, { alertServiceKey } from '@/shared/alert/alert.service';
import { bButtonStub, bModalStub, routerLinkStub, triggerAll } from '@/testing/stubs';

import { type IUserManagement } from './user-management.model';
import { userManagementServiceKey } from './user-management.service';
import UserManagement from './user-management.vue';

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

type UserManagementComponentType = InstanceType<typeof UserManagement>;

describe('Component Tests', () => {
  let alertService: AlertService;

  describe('UserManagement Management Component', () => {
    let userManagementServiceStub: Record<string, Mock>;
    let mountOptions: NonNullable<MountingOptions<UserManagementComponentType>['global']>;
    let router: Router;

    beforeEach(async () => {
      router = createRouter({ history: createMemoryHistory(), routes: [{ path: '/', component: { render: () => null } }] });
      await router.push('/');

      userManagementServiceStub = {
        retrieve: vi.fn(),
        delete: vi.fn(),
        update: vi.fn().mockResolvedValue({}),
      };
      userManagementServiceStub.retrieve.mockResolvedValue({ headers: {} });

      alertService = new AlertService({
        i18n: { t: vi.fn() },
        toast: {
          create: vi.fn(),
        },
      });

      mountOptions = {
        stubs: {
          jhiItemCount: true,
          bPagination: true,
          bModal: bModalStub,
          'font-awesome-icon': true,
          'jhi-sort-header': JhiSortHeader,
          'b-button': bButtonStub,
          'router-link': routerLinkStub,
        },
        plugins: [router],
        provide: {
          [alertServiceKey as symbol]: alertService,
          [userManagementServiceKey as symbol]: () => userManagementServiceStub,
          [currentAccountKey as symbol]: { username: ref('admin') },
        },
      };
    });

    describe('Mount', () => {
      it('Should call load all on init', async () => {
        // GIVEN
        userManagementServiceStub.retrieve.mockResolvedValue({ headers: {}, data: [userManagementSampleWithRelationships] });

        // WHEN
        const wrapper = shallowMount(UserManagement, { global: mountOptions });
        const comp = wrapper.vm;
        await flushPromises();

        // THEN
        expect(userManagementServiceStub.retrieve).toHaveBeenCalledOnce();
        expect(comp.userManagements[0]).toEqual(expect.objectContaining({ login: 'Ozella.Kertzmann' }));
      });

      it('should calculate the sort attribute for an id', async () => {
        // WHEN
        const wrapper = shallowMount(UserManagement, { global: mountOptions });
        const comp = wrapper.vm;
        await comp.$nextTick();

        // THEN
        expect(userManagementServiceStub.retrieve.mock.lastCall?.[0]).toMatchObject({
          sort: ['id,asc'],
        });
      });

      it('should change the page from the pagination', async () => {
        // GIVEN
        const wrapper = shallowMount(UserManagement, { global: mountOptions });
        await flushPromises();

        // WHEN
        wrapper.findComponent({ name: 'b-pagination' }).vm.$emit('update:modelValue', 2);
        await flushPromises();

        // THEN
        expect(wrapper.vm.page).toBe(2);
      });
    });
    describe('Handles', () => {
      let comp: UserManagementComponentType;

      beforeEach(async () => {
        const wrapper = shallowMount(UserManagement, { global: mountOptions });
        comp = wrapper.vm;
        await comp.$nextTick();
        userManagementServiceStub.retrieve.mockReset();
        userManagementServiceStub.retrieve.mockResolvedValue({ headers: {}, data: [] });
      });

      it('Should call delete service on confirmDelete', async () => {
        // GIVEN
        userManagementServiceStub.delete.mockResolvedValue({});

        // WHEN
        comp.prepareRemove({ login: 'Ozella.Kertzmann' });

        comp.removeUserManagement();
        await comp.$nextTick(); // clear components

        // THEN
        expect(userManagementServiceStub.delete).toHaveBeenCalled();

        // THEN
        await comp.$nextTick(); // handle component clear watch
        expect(userManagementServiceStub.retrieve).toHaveBeenCalledTimes(1);
      });
    });

    describe('Sort headers', () => {
      it('Should sort by a column from the button of its header', async () => {
        // GIVEN
        userManagementServiceStub.retrieve.mockResolvedValue({ headers: {}, data: [userManagementSample] });
        const wrapper = shallowMount(UserManagement, { global: mountOptions });
        await flushPromises();

        // WHEN
        await wrapper.find('th button').trigger('click');
        // The order is kept in the route, which the click navigates.
        await flushPromises();

        // THEN
        expect(wrapper.vm.propOrder).toBe('login');
        expect(wrapper.find('th').attributes('aria-sort')).toBe('ascending');
      });
    });

    describe('Actions', () => {
      it('Should handle the actions of the list', async () => {
        // GIVEN
        userManagementServiceStub.retrieve.mockResolvedValue({
          headers: {},
          data: [userManagementSample, { ...userManagementSample, login: 'other', activated: !userManagementSample.activated }],
        });
        userManagementServiceStub.delete.mockResolvedValue({});
        const wrapper = shallowMount(UserManagement, { global: mountOptions });
        await flushPromises();

        // WHEN
        await triggerAll(wrapper, 'button, th, a', 'click');
        // A second click on a column reverses its order.
        await triggerAll(wrapper, 'th button', 'click');
        await flushPromises();

        // THEN
        expect(userManagementServiceStub.retrieve.mock.calls.length).toBeGreaterThan(1);
        // The last entity of the list is deleted.
        expect(userManagementServiceStub.delete).toHaveBeenCalledWith('other');
      });
    });

    describe('Activation', () => {
      it('Should update the activation of the user and reload the list', async () => {
        // GIVEN
        userManagementServiceStub.retrieve.mockResolvedValue({ headers: {}, data: [userManagementSample] });
        const wrapper = shallowMount(UserManagement, { global: mountOptions });
        const comp = wrapper.vm;
        await flushPromises();

        // WHEN
        await comp.setActive(userManagementSample, false);
        await flushPromises();

        // THEN
        expect(userManagementServiceStub.update).toHaveBeenCalledWith({ ...userManagementSample, activated: false });
        expect(userManagementServiceStub.retrieve).toHaveBeenCalledTimes(2);
      });
    });

    describe('Errors and defaults', () => {
      it('Should show the error of a failed load', async () => {
        // GIVEN
        userManagementServiceStub.retrieve.mockRejectedValue({ response: { status: 500 } });
        const showHttpError = vi.spyOn(alertService, 'showHttpError').mockImplementation(() => {});

        // WHEN
        shallowMount(UserManagement, { global: mountOptions });
        await flushPromises();

        // THEN
        expect(showHttpError).toHaveBeenCalledWith({ status: 500 });
      });

      it('Should use the default service', async () => {
        // GIVEN
        const get = vi.spyOn(axios, 'get').mockResolvedValue({ headers: {}, data: [] });

        // WHEN
        const wrapper = shallowMount(UserManagement, {
          global: {
            ...mountOptions,
            provide: { [currentAccountKey as symbol]: { username: ref('admin') } },
            plugins: [...(mountOptions?.plugins ?? []), createBootstrap()],
          },
        });
        await flushPromises();

        // THEN
        expect(wrapper.vm.userManagements).toEqual([]);
        expect(get).toHaveBeenCalled();
        get.mockRestore();
      });
    });
  });
});
