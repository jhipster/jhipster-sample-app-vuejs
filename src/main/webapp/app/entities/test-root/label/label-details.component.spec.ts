import { type Mock, afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { reactive } from 'vue';
import { type RouteLocation } from 'vue-router';

import { type MountingOptions, flushPromises, shallowMount } from '@vue/test-utils';
import axios, { CanceledError } from 'axios';
import { createBootstrap } from 'bootstrap-vue-next';

import AlertService, { alertServiceKey } from '@/shared/alert/alert.service';
import { bButtonStub, bModalStub, routerLinkStub, triggerAll } from '@/testing/stubs';

import LabelDetails from './label-details.vue';
import { type ILabel } from './label.model';
import { labelServiceKey } from './label.service';

type LabelDetailsComponentType = InstanceType<typeof LabelDetails>;

let route: Partial<RouteLocation>;
const routerGoMock = vi.fn();
const routerReplaceMock = vi.fn();
const routerPushMock = vi.fn();

vi.mock('vue-router', () => ({
  useRoute: () => route,
  useRouter: () => ({ go: routerGoMock, push: routerPushMock, replace: routerReplaceMock }),
}));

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

describe('Component Tests', () => {
  let alertService: AlertService;

  afterEach(() => {
    vi.resetAllMocks();
  });

  describe('Label Management Detail Component', () => {
    let labelServiceStub: Record<string, Mock>;
    let mountOptions: NonNullable<MountingOptions<LabelDetailsComponentType>['global']>;

    beforeEach(() => {
      route = {};
      labelServiceStub = {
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
          [labelServiceKey as symbol]: () => labelServiceStub,
        },
      };
    });

    describe('Navigate to details', () => {
      it('Should call load all on init', async () => {
        // GIVEN
        labelServiceStub.find.mockResolvedValue(labelSampleWithRelationships);
        route = {
          params: {
            labelId: `${4199}`,
          },
        };
        const wrapper = shallowMount(LabelDetails, { global: mountOptions });
        const comp = wrapper.vm;
        // WHEN
        await flushPromises();

        // THEN
        expect(comp.label).toMatchObject(labelSampleWithRelationships);
      });
    });

    describe('Previous state', () => {
      it('Should go previous state', async () => {
        labelServiceStub.find.mockResolvedValue(labelSample);
        const wrapper = shallowMount(LabelDetails, { global: mountOptions });
        const comp = wrapper.vm;
        await comp.$nextTick();

        comp.previousState();
        await comp.$nextTick();

        expect(routerGoMock).toHaveBeenCalledWith(-1);
      });
    });

    describe('Remove', () => {
      it('Should delete entity and navigate to list', async () => {
        labelServiceStub.find.mockResolvedValue(labelSample);
        route = {
          params: {
            labelId: `${4199}`,
          },
        };
        const wrapper = shallowMount(LabelDetails, { global: mountOptions });
        const comp = wrapper.vm;
        await comp.$nextTick();
        labelServiceStub.delete.mockResolvedValue({});

        comp.prepareRemove(labelSample);
        comp.removeLabel();
        await flushPromises();

        expect(labelServiceStub.delete).toHaveBeenCalledWith(4199);
        expect(routerPushMock).toHaveBeenCalledWith({ name: 'Label' });
      });
    });

    describe('Actions', () => {
      it('Should handle the actions of the details', async () => {
        // GIVEN
        labelServiceStub.find.mockResolvedValue(labelSample);
        labelServiceStub.delete.mockResolvedValue({});
        route = {
          params: {
            labelId: `${4199}`,
          },
        };
        const wrapper = shallowMount(LabelDetails, { global: mountOptions });
        await flushPromises();

        // WHEN
        await triggerAll(wrapper, 'button, a', 'click');
        await flushPromises();

        // THEN
        expect(routerGoMock).toHaveBeenCalledWith(-1);
        expect(labelServiceStub.delete).toHaveBeenCalledWith(4199);
      });
    });

    describe('Route changes', () => {
      it('Should load again when the id of the route changes', async () => {
        // GIVEN
        labelServiceStub.find.mockResolvedValue(labelSample);
        route = reactive({ params: { labelId: '123' } });
        shallowMount(LabelDetails, { global: mountOptions });
        await flushPromises();

        // WHEN
        route.params = { labelId: '456' };
        await flushPromises();

        // THEN
        expect(labelServiceStub.find.mock.calls.map(([id]) => id)).toEqual(['123', '456']);
        expect(labelServiceStub.find.mock.calls[0][1].signal.aborted).toBe(true);
      });

      it('Should not show the error of an aborted load', async () => {
        // GIVEN
        labelServiceStub.find.mockRejectedValue(new CanceledError());
        const showHttpError = vi.spyOn(alertService, 'showHttpError').mockImplementation(() => {});
        route = { params: { labelId: '123' } };

        // WHEN
        shallowMount(LabelDetails, { global: mountOptions });
        await flushPromises();

        // THEN
        expect(showHttpError).not.toHaveBeenCalled();
      });
    });

    describe('Errors and defaults', () => {
      it('Should leave for the page not found when the entity does not exist', async () => {
        // GIVEN
        labelServiceStub.find.mockRejectedValue({ response: { status: 404 } });
        const showHttpError = vi.spyOn(alertService, 'showHttpError').mockImplementation(() => {});
        route = { params: { labelId: `${4199}` } };

        // WHEN
        shallowMount(LabelDetails, { global: mountOptions });
        await flushPromises();

        // THEN
        expect(routerReplaceMock).toHaveBeenCalledWith({ name: 'NotFound' });
        expect(showHttpError).not.toHaveBeenCalled();
      });

      it('Should show the error of a failed load', async () => {
        // GIVEN
        labelServiceStub.find.mockRejectedValue({ response: { status: 500 } });
        const showHttpError = vi.spyOn(alertService, 'showHttpError').mockImplementation(() => {});
        route = {
          params: {
            labelId: `${4199}`,
          },
        };

        // WHEN
        shallowMount(LabelDetails, { global: mountOptions });
        await flushPromises();

        // THEN
        expect(showHttpError).toHaveBeenCalledWith({ status: 500 });
      });

      it('Should show the error of a failed removal', async () => {
        // GIVEN
        labelServiceStub.find.mockResolvedValue(labelSample);
        labelServiceStub.delete.mockRejectedValue({ response: { status: 500 } });
        const showHttpError = vi.spyOn(alertService, 'showHttpError').mockImplementation(() => {});
        const wrapper = shallowMount(LabelDetails, { global: mountOptions });
        const comp = wrapper.vm;

        // WHEN
        comp.prepareRemove(labelSample);
        await comp.removeLabel();

        // THEN
        expect(showHttpError).toHaveBeenCalledWith({ status: 500 });
      });

      it('Should use the default service', async () => {
        // GIVEN
        const get = vi.spyOn(axios, 'get').mockResolvedValue({ data: labelSample });
        route = {
          params: {
            labelId: `${4199}`,
          },
        };

        // WHEN
        const wrapper = shallowMount(LabelDetails, { global: { ...mountOptions, provide: {}, plugins: [createBootstrap()] } });
        await flushPromises();

        // THEN
        expect(wrapper.vm.label).toMatchObject(labelSample);
        expect(get).toHaveBeenCalled();
        get.mockRestore();
      });
    });
  });
});
