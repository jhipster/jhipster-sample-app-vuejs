import { type Mock, afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { reactive } from 'vue';
import { type RouteLocation } from 'vue-router';

import { type MountingOptions, flushPromises, shallowMount } from '@vue/test-utils';
import axios, { CanceledError } from 'axios';
import { createBootstrap } from 'bootstrap-vue-next';

import AlertService, { alertServiceKey } from '@/shared/alert/alert.service';
import { CONSTRAINT_VIOLATION_TYPE } from '@/shared/jhipster/error.constants';
import { contentStub, modelInputStub, triggerAll } from '@/testing/stubs';

import LabelUpdate from './label-update.vue';
import { type ILabel } from './label.model';
import LabelService, { labelServiceKey } from './label.service';

type LabelUpdateComponentType = InstanceType<typeof LabelUpdate>;

let route: Partial<RouteLocation>;
const routerGoMock = vi.fn();
const routerReplaceMock = vi.fn();

vi.mock('vue-router', () => ({
  useRoute: () => route,
  useRouter: () => ({ go: routerGoMock, replace: routerReplaceMock }),
}));

const labelSample: ILabel = {
  ...{
    id: 11722,
    labelName: 'gloomy unless sew',
  },
  id: 4199,
};

describe('Component Tests', () => {
  let mountOptions: NonNullable<MountingOptions<LabelUpdateComponentType>['global']>;
  let alertService: AlertService;

  describe('Label Management Update Component', () => {
    let comp: LabelUpdateComponentType;
    let labelServiceStub: Record<string, Mock>;

    beforeEach(() => {
      route = {};
      labelServiceStub = {
        retrieve: vi.fn(),
        find: vi.fn(),
        update: vi.fn(),
        create: vi.fn(),
      };
      labelServiceStub.retrieve.mockResolvedValueOnce([]);

      alertService = new AlertService({
        i18n: { t: vi.fn() },
        toast: {
          create: vi.fn(),
        },
      });

      mountOptions = {
        stubs: {
          'font-awesome-icon': true,
          'b-input-group': contentStub,
          'b-input-group-prepend': contentStub,
          'b-form-datepicker': modelInputStub,
          'b-form-input': modelInputStub,
        },
        provide: {
          [alertServiceKey as symbol]: alertService,
          [labelServiceKey as symbol]: () => labelServiceStub,
        },
      };
    });

    afterEach(() => {
      vi.resetAllMocks();
    });

    describe('save', () => {
      it('Should not allow saving while the entity loads', async () => {
        // GIVEN
        const { promise, resolve } = Promise.withResolvers<typeof labelSample>();
        labelServiceStub.find.mockReturnValue(promise);
        route = { params: { labelId: '123' } };

        // WHEN
        const wrapper = shallowMount(LabelUpdate, { global: mountOptions });

        // THEN
        expect(wrapper.find('[data-cy="entityCreateSaveButton"]').attributes('disabled')).toBeDefined();

        // WHEN
        resolve(labelSample);
        await flushPromises();

        // THEN
        expect(wrapper.vm.isLoading).toBe(false);
      });

      it('Should call update service on save for existing entity', async () => {
        // GIVEN
        const wrapper = shallowMount(LabelUpdate, { global: mountOptions });
        comp = wrapper.vm;
        comp.label = labelSample;
        // The save is what is tested: the form is taken as valid, whatever the sample.
        vi.spyOn(comp.v$, '$invalid', 'get').mockReturnValue(false);
        labelServiceStub.update.mockResolvedValue(labelSample);

        // WHEN
        comp.save();
        await flushPromises();

        // THEN
        expect(labelServiceStub.update).toHaveBeenCalledWith(labelSample);
        expect(comp.isSaving).toEqual(false);
      });

      it('Should mark the fields of an invalid form instead of saving it', async () => {
        // GIVEN
        const wrapper = shallowMount(LabelUpdate, { global: mountOptions });
        comp = wrapper.vm;
        vi.spyOn(comp.v$, '$invalid', 'get').mockReturnValue(true);
        const touch = vi.spyOn(comp.v$, '$touch');

        // WHEN
        await comp.save();

        // THEN
        expect(touch).toHaveBeenCalled();
        expect(labelServiceStub.create).not.toHaveBeenCalled();
        expect(labelServiceStub.update).not.toHaveBeenCalled();
      });

      it('Should show under each field the message of the server that refused it', async () => {
        // GIVEN
        const properties = ['labelName'];
        vi.spyOn(alertService, 'showHttpError').mockImplementation(() => {});
        vi.spyOn(alertService, 'getFieldErrorMessage').mockImplementation(({ field }) => `${field} is refused`);
        const refused = {
          response: {
            status: 400,
            data: {
              type: CONSTRAINT_VIOLATION_TYPE,
              fieldErrors: properties.map(field => ({ objectName: 'label', field, message: 'is refused' })),
            },
          },
        };
        labelServiceStub.create.mockRejectedValue(refused);
        labelServiceStub.update.mockRejectedValue(refused);
        const wrapper = shallowMount(LabelUpdate, { global: mountOptions });
        comp = wrapper.vm;
        comp.label = { ...labelSample };
        await comp.$nextTick();
        expect(comp.v$.$invalid).toBe(false);

        // WHEN
        await comp.save();
        await flushPromises();

        // THEN
        const messages = wrapper.findAll('small.text-danger').map(error => error.text());
        expect(properties.filter(property => !messages.includes(`${property} is refused`))).toEqual([]);
      });

      it('Should send again a form the server refused, its messages left to the rules of the client', async () => {
        // GIVEN
        vi.spyOn(alertService, 'showHttpError').mockImplementation(() => {});
        const refused = {
          response: {
            status: 400,
            data: { type: CONSTRAINT_VIOLATION_TYPE, fieldErrors: [{ objectName: 'label', field: 'labelName', message: 'is refused' }] },
          },
        };
        labelServiceStub.create.mockRejectedValueOnce(refused).mockResolvedValue(labelSample);
        labelServiceStub.update.mockRejectedValueOnce(refused).mockResolvedValue(labelSample);
        const wrapper = shallowMount(LabelUpdate, { global: mountOptions });
        comp = wrapper.vm;
        comp.label = { ...labelSample };
        await comp.save();
        await flushPromises();
        // The message of the server stays until the next save.
        expect(comp.v$.labelName.$invalid).toBe(true);

        // WHEN
        await comp.save();
        await flushPromises();

        // THEN
        expect(labelServiceStub.create.mock.calls.length + labelServiceStub.update.mock.calls.length).toBe(2);
        expect(routerGoMock).toHaveBeenCalledWith(-1);
      });

      it('Should call create service on save for new entity', async () => {
        // GIVEN
        const entity = {};
        labelServiceStub.create.mockResolvedValue(entity);
        const wrapper = shallowMount(LabelUpdate, { global: mountOptions });
        comp = wrapper.vm;
        comp.label = entity;
        // The save is what is tested: the form is taken as valid, whatever the sample.
        vi.spyOn(comp.v$, '$invalid', 'get').mockReturnValue(false);

        // WHEN
        comp.save();
        await flushPromises();

        // THEN
        expect(labelServiceStub.create).toHaveBeenCalledWith(entity);
        expect(comp.isSaving).toEqual(false);
      });
    });

    describe('Before route enter', () => {
      it('Should retrieve data', async () => {
        // GIVEN
        labelServiceStub.find.mockResolvedValue(labelSample);
        labelServiceStub.retrieve.mockResolvedValue([labelSample]);

        // WHEN
        route = {
          params: {
            labelId: `${labelSample.id}`,
          },
        };
        const wrapper = shallowMount(LabelUpdate, { global: mountOptions });
        comp = wrapper.vm;
        await comp.$nextTick();

        // THEN
        expect(comp.label).toMatchObject(labelSample);
      });

      it('Should load an entity without values', async () => {
        // GIVEN
        // The server gives null for a collection without values.
        const entityWithoutValues = {
          id: 4199,
        };
        labelServiceStub.find.mockResolvedValue(entityWithoutValues);

        // WHEN
        route = {
          params: {
            labelId: `${labelSample.id}`,
          },
        };
        const wrapper = shallowMount(LabelUpdate, { global: mountOptions });
        comp = wrapper.vm;
        await flushPromises();

        // THEN
        expect(comp.label).toEqual(entityWithoutValues);
      });
    });

    describe('Previous state', () => {
      it('Should go previous state', async () => {
        labelServiceStub.find.mockResolvedValue(labelSample);
        const wrapper = shallowMount(LabelUpdate, { global: mountOptions });
        comp = wrapper.vm;
        await comp.$nextTick();

        comp.previousState();
        await comp.$nextTick();

        expect(routerGoMock).toHaveBeenCalledWith(-1);
      });
    });

    describe('Form', () => {
      it('Should mark the fields only once they are touched', async () => {
        // GIVEN
        const wrapper = shallowMount(LabelUpdate, { global: mountOptions });
        comp = wrapper.vm;
        await comp.$nextTick();
        expect(wrapper.findAll('.is-valid, .is-invalid, .is-touched')).toHaveLength(0);

        // WHEN
        comp.v$.$touch();
        await comp.$nextTick();

        // THEN
        expect(wrapper.findAll('.is-touched').length).toBeGreaterThan(0);
      });

      it('Should mark a field once it is left', async () => {
        // GIVEN
        const wrapper = shallowMount(LabelUpdate, { global: mountOptions });
        comp = wrapper.vm;
        await comp.$nextTick();
        const field = wrapper.find('[data-cy="labelName"]');
        expect(field.classes()).not.toContain('is-touched');

        // WHEN
        await field.trigger('blur');

        // THEN
        expect(field.classes()).toContain('is-touched');
      });

      it('Should show the validation errors', async () => {
        // GIVEN
        const wrapper = shallowMount(LabelUpdate, { global: mountOptions });
        comp = wrapper.vm;

        // WHEN
        comp.v$.$touch();
        await comp.$nextTick();

        // THEN
        expect(comp.v$.$invalid).toBe(true);
        expect(wrapper.findAll('.text-danger').length).toBeGreaterThan(0);
      });

      it('Should show the errors of invalid values', async () => {
        // GIVEN
        const wrapper = shallowMount(LabelUpdate, { global: mountOptions });
        comp = wrapper.vm;

        // WHEN
        Object.assign(comp.label, {
          labelName: 'x',
        });
        comp.v$.$touch();
        await comp.$nextTick();

        // THEN
        expect(comp.v$.labelName.$invalid).toBe(true);
        expect(wrapper.findAll('.text-danger').length).toBeGreaterThanOrEqual(1);
      });

      it('Should edit and save the entity from the form', async () => {
        // GIVEN
        // A copy: the inputs change the entity, the sample of the other tests stays as it is.
        labelServiceStub.find.mockResolvedValue({ ...labelSample });
        labelServiceStub.update.mockResolvedValue(labelSample);
        route = {
          params: {
            labelId: `${labelSample.id}`,
          },
        };
        const wrapper = shallowMount(LabelUpdate, { global: mountOptions });
        comp = wrapper.vm;
        await flushPromises();

        // WHEN
        await triggerAll(wrapper, 'input:not([type="file"]), textarea', 'input');
        await triggerAll(wrapper, 'input, select', 'change');
        await triggerAll(wrapper, 'input, select, textarea', 'blur');
        await triggerAll(wrapper, 'button[type="button"]', 'click');
        // The save is what is tested: the form is taken as valid, whatever the values the inputs took.
        vi.spyOn(comp.v$, '$invalid', 'get').mockReturnValue(false);
        await wrapper.find('form').trigger('submit');
        await flushPromises();

        // THEN
        expect(labelServiceStub.update).toHaveBeenCalled();
        expect(routerGoMock).toHaveBeenCalledWith(-1);
      });
    });

    describe('Route changes', () => {
      it('Should load again when the id of the route changes', async () => {
        // GIVEN
        labelServiceStub.find.mockResolvedValue(labelSample);
        route = reactive({ params: { labelId: '123' } });
        const wrapper = shallowMount(LabelUpdate, { global: mountOptions });
        await flushPromises();

        // WHEN
        route.params = { labelId: '456' };
        await flushPromises();

        // THEN
        expect(labelServiceStub.find.mock.calls.map(([id]) => id)).toEqual(['123', '456']);
        expect(labelServiceStub.find.mock.calls[0][1].signal.aborted).toBe(true);

        // WHEN
        route.params = {};
        await flushPromises();

        // THEN
        expect(wrapper.vm.label.id).toBeUndefined();
      });

      it('Should leave the fields untouched when the id of the route changes', async () => {
        // GIVEN
        labelServiceStub.find.mockResolvedValue(labelSample);
        route = reactive({ params: { labelId: '123' } });
        const wrapper = shallowMount(LabelUpdate, { global: mountOptions });
        await flushPromises();
        wrapper.vm.v$.$touch();
        expect(wrapper.vm.v$.$anyDirty).toBe(true);

        // WHEN
        route.params = { labelId: '456' };
        await flushPromises();

        // THEN
        expect(wrapper.vm.v$.$anyDirty).toBe(false);
      });

      it('Should leave out the messages of the server of the other entity when the id of the route changes', async () => {
        // GIVEN
        vi.spyOn(alertService, 'showHttpError').mockImplementation(() => {});
        const refused = {
          response: {
            status: 400,
            data: { type: CONSTRAINT_VIOLATION_TYPE, fieldErrors: [{ objectName: 'label', field: 'labelName', message: 'is refused' }] },
          },
        };
        labelServiceStub.find.mockResolvedValue(labelSample);
        labelServiceStub.create.mockRejectedValue(refused);
        labelServiceStub.update.mockRejectedValue(refused);
        route = reactive({ params: { labelId: '123' } });
        const wrapper = shallowMount(LabelUpdate, { global: mountOptions });
        await flushPromises();
        await wrapper.vm.save();
        await flushPromises();
        expect(wrapper.vm.v$.labelName.$externalResults).not.toEqual([]);

        // WHEN
        route.params = { labelId: '456' };
        await flushPromises();

        // THEN
        expect(wrapper.vm.v$.labelName.$externalResults).toEqual([]);
      });

      it('Should not show the error of an aborted load', async () => {
        // GIVEN
        labelServiceStub.find.mockRejectedValue(new CanceledError());
        const showHttpError = vi.spyOn(alertService, 'showHttpError').mockImplementation(() => {});
        route = { params: { labelId: '123' } };

        // WHEN
        shallowMount(LabelUpdate, { global: mountOptions });
        await flushPromises();

        // THEN
        expect(showHttpError).not.toHaveBeenCalled();
      });
    });

    describe('Errors and defaults', () => {
      it('Should leave for the page not found when the entity to update does not exist', async () => {
        // GIVEN
        labelServiceStub.find.mockRejectedValue({ response: { status: 404 } });
        const showHttpError = vi.spyOn(alertService, 'showHttpError').mockImplementation(() => {});
        route = { params: { labelId: `${labelSample.id}` } };

        // WHEN
        shallowMount(LabelUpdate, { global: mountOptions });
        await flushPromises();

        // THEN
        expect(routerReplaceMock).toHaveBeenCalledWith({ name: 'NotFound' });
        expect(showHttpError).not.toHaveBeenCalledWith({ status: 404 });
      });

      it('Should show the error of a failed load', async () => {
        // GIVEN
        labelServiceStub.find.mockRejectedValue({ response: { status: 500 } });
        const showHttpError = vi.spyOn(alertService, 'showHttpError').mockImplementation(() => {});
        route = {
          params: {
            labelId: `${labelSample.id}`,
          },
        };

        // WHEN
        shallowMount(LabelUpdate, { global: mountOptions });
        await flushPromises();

        // THEN
        expect(showHttpError).toHaveBeenCalledWith({ status: 500 });
      });

      it('Should show the error of a failed save', async () => {
        // GIVEN
        labelServiceStub.update.mockRejectedValue({ response: { status: 500 } });
        labelServiceStub.create.mockRejectedValue({ response: { status: 500 } });
        const showHttpError = vi.spyOn(alertService, 'showHttpError').mockImplementation(() => {});
        const wrapper = shallowMount(LabelUpdate, { global: mountOptions });
        comp = wrapper.vm;

        // WHEN
        comp.label = labelSample;
        // The save is what is tested: the form is taken as valid, whatever the sample.
        vi.spyOn(comp.v$, '$invalid', 'get').mockReturnValue(false);
        comp.save();
        await flushPromises();
        comp.label = {};
        vi.spyOn(comp.v$, '$invalid', 'get').mockReturnValue(false);
        comp.save();
        await flushPromises();

        // THEN
        expect(showHttpError).toHaveBeenCalledTimes(2);
        expect(comp.isSaving).toBe(false);
      });

      it('Should use the default services', async () => {
        // GIVEN
        const get = vi.spyOn(axios, 'get').mockResolvedValue({ headers: {}, data: [] });

        // WHEN
        const wrapper = shallowMount(LabelUpdate, { global: { ...mountOptions, provide: {}, plugins: [createBootstrap()] } });
        await flushPromises();

        // THEN
        expect(wrapper.vm.labelService()).toBeInstanceOf(LabelService);
        expect(wrapper.vm.alertService).toBeInstanceOf(AlertService);
        get.mockRestore();
      });
    });
  });
});
