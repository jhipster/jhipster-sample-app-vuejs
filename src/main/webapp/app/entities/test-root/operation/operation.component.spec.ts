import { type Mock, beforeEach, describe, expect, it, vi } from 'vitest';
import { type Router, createMemoryHistory, createRouter } from 'vue-router';

import { type MountingOptions, flushPromises, shallowMount } from '@vue/test-utils';
import axios from 'axios';
import { createBootstrap } from 'bootstrap-vue-next';

import JhiSortHeader from '@/components/jhi-sort-header.vue';
import AlertService, { alertServiceKey } from '@/shared/alert/alert.service';
import { bButtonStub, bModalStub, routerLinkStub, triggerAll } from '@/testing/stubs';

import { type IOperation } from './operation.model';
import { operationServiceKey } from './operation.service';
import Operation from './operation.vue';

const operationSample: IOperation = {
  ...{
    id: 13289,
    date: '2015-08-05T04:43',
    description: 'yowza',
    amount: 13675.92,
  },
  id: 13822,
};
const bankAccountOption = { id: 22720 };
const labelOption = { id: 4199 };
const operationSampleWithRelationships = {
  ...operationSample,
  bankAccount: bankAccountOption,
  labels: [labelOption, { id: 7351 }],
};

type OperationComponentType = InstanceType<typeof Operation>;

describe('Component Tests', () => {
  let alertService: AlertService;

  describe('Operation Management Component', () => {
    let operationServiceStub: Record<string, Mock>;
    let mountOptions: NonNullable<MountingOptions<OperationComponentType>['global']>;
    let router: Router;

    beforeEach(async () => {
      router = createRouter({ history: createMemoryHistory(), routes: [{ path: '/', component: { render: () => null } }] });
      await router.push('/');

      operationServiceStub = {
        retrieve: vi.fn(),
        delete: vi.fn(),
      };
      operationServiceStub.retrieve.mockResolvedValue({ headers: {} });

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
          [operationServiceKey as symbol]: () => operationServiceStub,
        },
      };
    });

    describe('Mount', () => {
      it('Should call load all on init', async () => {
        // GIVEN
        operationServiceStub.retrieve.mockResolvedValue({ headers: {}, data: [operationSampleWithRelationships] });

        // WHEN
        const wrapper = shallowMount(Operation, { global: mountOptions });
        const comp = wrapper.vm;
        await flushPromises();

        // THEN
        expect(operationServiceStub.retrieve).toHaveBeenCalledOnce();
        expect(comp.operations[0]).toEqual(expect.objectContaining({ id: 13822 }));
      });

      it('should calculate the sort attribute for an id', async () => {
        // WHEN
        const wrapper = shallowMount(Operation, { global: mountOptions });
        const comp = wrapper.vm;
        await comp.$nextTick();

        // THEN
        expect(operationServiceStub.retrieve.mock.lastCall?.[0]).toMatchObject({
          sort: ['id,asc'],
        });
      });
    });
    describe('Handles', () => {
      let comp: OperationComponentType;

      beforeEach(async () => {
        const wrapper = shallowMount(Operation, { global: mountOptions });
        comp = wrapper.vm;
        await comp.$nextTick();
        operationServiceStub.retrieve.mockReset();
        operationServiceStub.retrieve.mockResolvedValue({ headers: {}, data: [] });
      });

      it('Should call delete service on confirmDelete', async () => {
        // GIVEN
        operationServiceStub.delete.mockResolvedValue({});

        // WHEN
        comp.prepareRemove({ id: 13822 });

        comp.removeOperation();
        await comp.$nextTick(); // clear components

        // THEN
        expect(operationServiceStub.delete).toHaveBeenCalled();

        // THEN
        await comp.$nextTick(); // handle component clear watch
        expect(operationServiceStub.retrieve).toHaveBeenCalledTimes(1);
      });
    });

    describe('Sort headers', () => {
      it('Should sort by a column from the button of its header', async () => {
        // GIVEN
        operationServiceStub.retrieve.mockResolvedValue({ headers: {}, data: [operationSample] });
        const wrapper = shallowMount(Operation, { global: mountOptions });
        await flushPromises();

        // WHEN
        await wrapper.find('th button').trigger('click');
        // The order is kept in the route, which the click navigates.
        await flushPromises();

        // THEN
        expect(wrapper.vm.propOrder).toBe('id');
        expect(wrapper.find('th').attributes('aria-sort')).toBe('descending');
      });
    });

    describe('Actions', () => {
      it('Should handle the actions of the list', async () => {
        // GIVEN
        operationServiceStub.retrieve.mockResolvedValue({ headers: {}, data: [operationSample] });
        operationServiceStub.delete.mockResolvedValue({});
        const wrapper = shallowMount(Operation, { global: mountOptions });
        await flushPromises();

        // WHEN
        await triggerAll(wrapper, 'button, th, a', 'click');
        // A second click on a column reverses its order.
        await triggerAll(wrapper, 'th button', 'click');
        await flushPromises();

        // THEN
        expect(operationServiceStub.retrieve.mock.calls.length).toBeGreaterThan(1);
        // The last entity of the list is deleted.
        expect(operationServiceStub.delete).toHaveBeenCalledWith(13822);
      });
    });

    describe('Errors and defaults', () => {
      it('Should show the error of a failed load', async () => {
        // GIVEN
        operationServiceStub.retrieve.mockRejectedValue({ response: { status: 500 } });
        const showHttpError = vi.spyOn(alertService, 'showHttpError').mockImplementation(() => {});

        // WHEN
        shallowMount(Operation, { global: mountOptions });
        await flushPromises();

        // THEN
        expect(showHttpError).toHaveBeenCalledWith({ status: 500 });
      });

      it('Should use the default service', async () => {
        // GIVEN
        const get = vi.spyOn(axios, 'get').mockResolvedValue({ headers: {}, data: [] });

        // WHEN
        const wrapper = shallowMount(Operation, {
          global: { ...mountOptions, provide: {}, plugins: [...(mountOptions?.plugins ?? []), createBootstrap()] },
        });
        await flushPromises();

        // THEN
        expect(wrapper.vm.operations).toEqual([]);
        expect(get).toHaveBeenCalled();
        get.mockRestore();
      });
    });
  });
});
