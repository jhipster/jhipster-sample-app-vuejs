import { type Mock, afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { reactive } from 'vue';
import { type RouteLocation } from 'vue-router';

import { type MountingOptions, flushPromises, shallowMount } from '@vue/test-utils';
import axios, { CanceledError } from 'axios';
import { createBootstrap } from 'bootstrap-vue-next';

import AlertService, { alertServiceKey } from '@/shared/alert/alert.service';
import { bButtonStub, bModalStub, routerLinkStub, triggerAll } from '@/testing/stubs';

import OperationDetails from './operation-details.vue';
import { type IOperation } from './operation.model';
import { operationServiceKey } from './operation.service';

type OperationDetailsComponentType = InstanceType<typeof OperationDetails>;

let route: Partial<RouteLocation>;
const routerGoMock = vi.fn();
const routerReplaceMock = vi.fn();
const routerPushMock = vi.fn();

vi.mock('vue-router', () => ({
  useRoute: () => route,
  useRouter: () => ({ go: routerGoMock, push: routerPushMock, replace: routerReplaceMock }),
}));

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

describe('Component Tests', () => {
  let alertService: AlertService;

  afterEach(() => {
    vi.resetAllMocks();
  });

  describe('Operation Management Detail Component', () => {
    let operationServiceStub: Record<string, Mock>;
    let mountOptions: NonNullable<MountingOptions<OperationDetailsComponentType>['global']>;

    beforeEach(() => {
      route = {};
      operationServiceStub = {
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
          [operationServiceKey as symbol]: () => operationServiceStub,
        },
      };
    });

    describe('Navigate to details', () => {
      it('Should call load all on init', async () => {
        // GIVEN
        operationServiceStub.find.mockResolvedValue(operationSampleWithRelationships);
        route = {
          params: {
            operationId: `${13822}`,
          },
        };
        const wrapper = shallowMount(OperationDetails, { global: mountOptions });
        const comp = wrapper.vm;
        // WHEN
        await flushPromises();

        // THEN
        expect(comp.operation).toMatchObject(operationSampleWithRelationships);
      });
    });

    describe('Previous state', () => {
      it('Should go previous state', async () => {
        operationServiceStub.find.mockResolvedValue(operationSample);
        const wrapper = shallowMount(OperationDetails, { global: mountOptions });
        const comp = wrapper.vm;
        await comp.$nextTick();

        comp.previousState();
        await comp.$nextTick();

        expect(routerGoMock).toHaveBeenCalledWith(-1);
      });
    });

    describe('Remove', () => {
      it('Should delete entity and navigate to list', async () => {
        operationServiceStub.find.mockResolvedValue(operationSample);
        route = {
          params: {
            operationId: `${13822}`,
          },
        };
        const wrapper = shallowMount(OperationDetails, { global: mountOptions });
        const comp = wrapper.vm;
        await comp.$nextTick();
        operationServiceStub.delete.mockResolvedValue({});

        comp.prepareRemove(operationSample);
        comp.removeOperation();
        await flushPromises();

        expect(operationServiceStub.delete).toHaveBeenCalledWith(13822);
        expect(routerPushMock).toHaveBeenCalledWith({ name: 'Operation' });
      });
    });

    describe('Actions', () => {
      it('Should handle the actions of the details', async () => {
        // GIVEN
        operationServiceStub.find.mockResolvedValue(operationSample);
        operationServiceStub.delete.mockResolvedValue({});
        route = {
          params: {
            operationId: `${13822}`,
          },
        };
        const wrapper = shallowMount(OperationDetails, { global: mountOptions });
        await flushPromises();

        // WHEN
        await triggerAll(wrapper, 'button, a', 'click');
        await flushPromises();

        // THEN
        expect(routerGoMock).toHaveBeenCalledWith(-1);
        expect(operationServiceStub.delete).toHaveBeenCalledWith(13822);
      });
    });

    describe('Route changes', () => {
      it('Should load again when the id of the route changes', async () => {
        // GIVEN
        operationServiceStub.find.mockResolvedValue(operationSample);
        route = reactive({ params: { operationId: '123' } });
        shallowMount(OperationDetails, { global: mountOptions });
        await flushPromises();

        // WHEN
        route.params = { operationId: '456' };
        await flushPromises();

        // THEN
        expect(operationServiceStub.find.mock.calls.map(([id]) => id)).toEqual(['123', '456']);
        expect(operationServiceStub.find.mock.calls[0][1].signal.aborted).toBe(true);
      });

      it('Should not show the error of an aborted load', async () => {
        // GIVEN
        operationServiceStub.find.mockRejectedValue(new CanceledError());
        const showHttpError = vi.spyOn(alertService, 'showHttpError').mockImplementation(() => {});
        route = { params: { operationId: '123' } };

        // WHEN
        shallowMount(OperationDetails, { global: mountOptions });
        await flushPromises();

        // THEN
        expect(showHttpError).not.toHaveBeenCalled();
      });
    });

    describe('Errors and defaults', () => {
      it('Should leave for the page not found when the entity does not exist', async () => {
        // GIVEN
        operationServiceStub.find.mockRejectedValue({ response: { status: 404 } });
        const showHttpError = vi.spyOn(alertService, 'showHttpError').mockImplementation(() => {});
        route = { params: { operationId: `${13822}` } };

        // WHEN
        shallowMount(OperationDetails, { global: mountOptions });
        await flushPromises();

        // THEN
        expect(routerReplaceMock).toHaveBeenCalledWith({ name: 'NotFound' });
        expect(showHttpError).not.toHaveBeenCalled();
      });

      it('Should show the error of a failed load', async () => {
        // GIVEN
        operationServiceStub.find.mockRejectedValue({ response: { status: 500 } });
        const showHttpError = vi.spyOn(alertService, 'showHttpError').mockImplementation(() => {});
        route = {
          params: {
            operationId: `${13822}`,
          },
        };

        // WHEN
        shallowMount(OperationDetails, { global: mountOptions });
        await flushPromises();

        // THEN
        expect(showHttpError).toHaveBeenCalledWith({ status: 500 });
      });

      it('Should show the error of a failed removal', async () => {
        // GIVEN
        operationServiceStub.find.mockResolvedValue(operationSample);
        operationServiceStub.delete.mockRejectedValue({ response: { status: 500 } });
        const showHttpError = vi.spyOn(alertService, 'showHttpError').mockImplementation(() => {});
        const wrapper = shallowMount(OperationDetails, { global: mountOptions });
        const comp = wrapper.vm;

        // WHEN
        comp.prepareRemove(operationSample);
        await comp.removeOperation();

        // THEN
        expect(showHttpError).toHaveBeenCalledWith({ status: 500 });
      });

      it('Should use the default service', async () => {
        // GIVEN
        const get = vi.spyOn(axios, 'get').mockResolvedValue({ data: operationSample });
        route = {
          params: {
            operationId: `${13822}`,
          },
        };

        // WHEN
        const wrapper = shallowMount(OperationDetails, { global: { ...mountOptions, provide: {}, plugins: [createBootstrap()] } });
        await flushPromises();

        // THEN
        expect(wrapper.vm.operation).toMatchObject(operationSample);
        expect(get).toHaveBeenCalled();
        get.mockRestore();
      });
    });
  });
});
