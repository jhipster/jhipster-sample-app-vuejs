import { type Mock, beforeEach, describe, expect, it, vi } from 'vitest';
import { type Router, createMemoryHistory, createRouter } from 'vue-router';

import { type MountingOptions, flushPromises, shallowMount } from '@vue/test-utils';
import axios from 'axios';
import { createBootstrap } from 'bootstrap-vue-next';

import JhiSortHeader from '@/components/jhi-sort-header.vue';
import AlertService, { alertServiceKey } from '@/shared/alert/alert.service';
import { bButtonStub, bModalStub, routerLinkStub, triggerAll } from '@/testing/stubs';

import { type ILabel } from './label.model';
import { labelServiceKey } from './label.service';
import Label from './label.vue';

const labelSample: ILabel = {
  ...{
    id: 11722,
    labelName: 'gloomy unless sew',
  },
  id: 4199,
};
const operationOption = { id: 13822 };
const labelSampleWithRelationships = {
  ...labelSample,
  operations: [operationOption, { id: 5986 }],
};

type LabelComponentType = InstanceType<typeof Label>;

describe('Component Tests', () => {
  let alertService: AlertService;

  describe('Label Management Component', () => {
    let labelServiceStub: Record<string, Mock>;
    let mountOptions: NonNullable<MountingOptions<LabelComponentType>['global']>;
    let router: Router;

    beforeEach(async () => {
      router = createRouter({ history: createMemoryHistory(), routes: [{ path: '/', component: { render: () => null } }] });
      await router.push('/');

      labelServiceStub = {
        retrieve: vi.fn(),
        delete: vi.fn(),
      };
      labelServiceStub.retrieve.mockResolvedValue({ headers: {} });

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
          [labelServiceKey as symbol]: () => labelServiceStub,
        },
      };
    });

    describe('Mount', () => {
      it('Should call load all on init', async () => {
        // GIVEN
        labelServiceStub.retrieve.mockResolvedValue({ headers: {}, data: [labelSampleWithRelationships] });

        // WHEN
        const wrapper = shallowMount(Label, { global: mountOptions });
        const comp = wrapper.vm;
        await flushPromises();

        // THEN
        expect(labelServiceStub.retrieve).toHaveBeenCalledOnce();
        expect(comp.labels[0]).toEqual(expect.objectContaining({ id: 4199 }));
      });

      it('should calculate the sort attribute for an id', async () => {
        // WHEN
        const wrapper = shallowMount(Label, { global: mountOptions });
        const comp = wrapper.vm;
        await comp.$nextTick();

        // THEN
        expect(labelServiceStub.retrieve.mock.lastCall?.[0]).toMatchObject({
          sort: ['id,asc'],
        });
      });

      it('should change the page from the pagination', async () => {
        // GIVEN
        const wrapper = shallowMount(Label, { global: mountOptions });
        await flushPromises();

        // WHEN
        wrapper.findComponent({ name: 'b-pagination' }).vm.$emit('update:modelValue', 2);
        await flushPromises();

        // THEN
        expect(wrapper.vm.page).toBe(2);
      });
    });
    describe('Handles', () => {
      let comp: LabelComponentType;

      beforeEach(async () => {
        const wrapper = shallowMount(Label, { global: mountOptions });
        comp = wrapper.vm;
        await comp.$nextTick();
        labelServiceStub.retrieve.mockReset();
        labelServiceStub.retrieve.mockResolvedValue({ headers: {}, data: [] });
      });

      it('Should call delete service on confirmDelete', async () => {
        // GIVEN
        labelServiceStub.delete.mockResolvedValue({});

        // WHEN
        comp.prepareRemove({ id: 4199 });

        comp.removeLabel();
        await comp.$nextTick(); // clear components

        // THEN
        expect(labelServiceStub.delete).toHaveBeenCalled();

        // THEN
        await comp.$nextTick(); // handle component clear watch
        expect(labelServiceStub.retrieve).toHaveBeenCalledTimes(1);
      });
    });

    describe('Sort headers', () => {
      it('Should sort by a column from the button of its header', async () => {
        // GIVEN
        labelServiceStub.retrieve.mockResolvedValue({ headers: {}, data: [labelSample] });
        const wrapper = shallowMount(Label, { global: mountOptions });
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
        labelServiceStub.retrieve.mockResolvedValue({ headers: {}, data: [labelSample] });
        labelServiceStub.delete.mockResolvedValue({});
        const wrapper = shallowMount(Label, { global: mountOptions });
        await flushPromises();

        // WHEN
        await triggerAll(wrapper, 'button, th, a', 'click');
        // A second click on a column reverses its order.
        await triggerAll(wrapper, 'th button', 'click');
        await flushPromises();

        // THEN
        expect(labelServiceStub.retrieve.mock.calls.length).toBeGreaterThan(1);
        // The last entity of the list is deleted.
        expect(labelServiceStub.delete).toHaveBeenCalledWith(4199);
      });
    });

    describe('Errors and defaults', () => {
      it('Should show the error of a failed load', async () => {
        // GIVEN
        labelServiceStub.retrieve.mockRejectedValue({ response: { status: 500 } });
        const showHttpError = vi.spyOn(alertService, 'showHttpError').mockImplementation(() => {});

        // WHEN
        shallowMount(Label, { global: mountOptions });
        await flushPromises();

        // THEN
        expect(showHttpError).toHaveBeenCalledWith({ status: 500 });
      });

      it('Should use the default service', async () => {
        // GIVEN
        const get = vi.spyOn(axios, 'get').mockResolvedValue({ headers: {}, data: [] });

        // WHEN
        const wrapper = shallowMount(Label, {
          global: { ...mountOptions, provide: {}, plugins: [...(mountOptions?.plugins ?? []), createBootstrap()] },
        });
        await flushPromises();

        // THEN
        expect(wrapper.vm.labels).toEqual([]);
        expect(get).toHaveBeenCalled();
        get.mockRestore();
      });
    });
  });
});
