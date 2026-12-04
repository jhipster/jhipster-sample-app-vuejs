import { type Mock, afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { reactive } from 'vue';
import { type RouteLocation } from 'vue-router';

import { type MountingOptions, flushPromises, shallowMount } from '@vue/test-utils';
import axios, { CanceledError } from 'axios';
import { createBootstrap } from 'bootstrap-vue-next';
import dayjs from 'dayjs';

import { DATE_TIME_LONG_FORMAT } from '@/composables/date-format';
import { bankAccountServiceKey } from '@/entities/test-root/bank-account-my-suffix/bank-account-my-suffix.service';
import { labelServiceKey } from '@/entities/test-root/label/label.service';
import AlertService, { alertServiceKey } from '@/shared/alert/alert.service';
import { CONSTRAINT_VIOLATION_TYPE } from '@/shared/jhipster/error.constants';
import { contentStub, modelInputStub, triggerAll } from '@/testing/stubs';

import OperationUpdate from './operation-update.vue';
import { type IOperation } from './operation.model';
import OperationService, { operationServiceKey } from './operation.service';

type OperationUpdateComponentType = InstanceType<typeof OperationUpdate>;

let route: Partial<RouteLocation>;
const routerGoMock = vi.fn();
const routerReplaceMock = vi.fn();

vi.mock('vue-router', () => ({
  useRoute: () => route,
  useRouter: () => ({ go: routerGoMock, replace: routerReplaceMock }),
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
  labels: [labelOption],
};

describe('Component Tests', () => {
  let mountOptions: NonNullable<MountingOptions<OperationUpdateComponentType>['global']>;
  let alertService: AlertService;

  describe('Operation Management Update Component', () => {
    let comp: OperationUpdateComponentType;
    let operationServiceStub: Record<string, Mock>;

    beforeEach(() => {
      route = {};
      operationServiceStub = {
        retrieve: vi.fn(),
        find: vi.fn(),
        update: vi.fn(),
        create: vi.fn(),
      };
      operationServiceStub.retrieve.mockResolvedValueOnce([]);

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
          [operationServiceKey as symbol]: () => operationServiceStub,
          [bankAccountServiceKey as symbol]: () => ({
            retrieve: vi.fn().mockResolvedValue({ data: [bankAccountOption] }),
          }),
          [labelServiceKey as symbol]: () => ({
            retrieve: vi.fn().mockResolvedValue({ data: [labelOption] }),
          }),
        },
      };
    });

    afterEach(() => {
      vi.resetAllMocks();
    });

    describe('load', () => {
      beforeEach(() => {
        const wrapper = shallowMount(OperationUpdate, { global: mountOptions });
        comp = wrapper.vm;
      });
      it('Should convert date from string', () => {
        // GIVEN
        const date = new Date('2019-10-15T11:42:02Z');

        // WHEN
        const convertedDate = comp.dateFormat.convertDateTimeFromServer(date);

        // THEN
        expect(convertedDate).toEqual(dayjs(date).format(DATE_TIME_LONG_FORMAT));
      });

      it('Should not convert date if date is not present', () => {
        expect(comp.dateFormat.convertDateTimeFromServer(null)).toBeNull();
      });
    });

    describe('save', () => {
      it('Should not allow saving while the entity loads', async () => {
        // GIVEN
        const { promise, resolve } = Promise.withResolvers<typeof operationSample>();
        operationServiceStub.find.mockReturnValue(promise);
        route = { params: { operationId: '123' } };

        // WHEN
        const wrapper = shallowMount(OperationUpdate, { global: mountOptions });

        // THEN
        expect(wrapper.find('[data-cy="entityCreateSaveButton"]').attributes('disabled')).toBeDefined();

        // WHEN
        resolve(operationSample);
        await flushPromises();

        // THEN
        expect(wrapper.vm.isLoading).toBe(false);
      });

      it('Should call update service on save for existing entity', async () => {
        // GIVEN
        const wrapper = shallowMount(OperationUpdate, { global: mountOptions });
        comp = wrapper.vm;
        comp.operation = operationSample;
        // The save is what is tested: the form is taken as valid, whatever the sample.
        vi.spyOn(comp.v$, '$invalid', 'get').mockReturnValue(false);
        operationServiceStub.update.mockResolvedValue(operationSample);

        // WHEN
        comp.save();
        await flushPromises();

        // THEN
        expect(operationServiceStub.update).toHaveBeenCalledWith(operationSample);
        expect(comp.isSaving).toEqual(false);
      });

      it('Should mark the fields of an invalid form instead of saving it', async () => {
        // GIVEN
        const wrapper = shallowMount(OperationUpdate, { global: mountOptions });
        comp = wrapper.vm;
        vi.spyOn(comp.v$, '$invalid', 'get').mockReturnValue(true);
        const touch = vi.spyOn(comp.v$, '$touch');

        // WHEN
        await comp.save();

        // THEN
        expect(touch).toHaveBeenCalled();
        expect(operationServiceStub.create).not.toHaveBeenCalled();
        expect(operationServiceStub.update).not.toHaveBeenCalled();
      });

      it('Should show under each field the message of the server that refused it', async () => {
        // GIVEN
        const properties = ['date', 'description', 'amount', 'bankAccount', 'labels'];
        vi.spyOn(alertService, 'showHttpError').mockImplementation(() => {});
        vi.spyOn(alertService, 'getFieldErrorMessage').mockImplementation(({ field }) => `${field} is refused`);
        const refused = {
          response: {
            status: 400,
            data: {
              type: CONSTRAINT_VIOLATION_TYPE,
              fieldErrors: properties.map(field => ({ objectName: 'operation', field, message: 'is refused' })),
            },
          },
        };
        operationServiceStub.create.mockRejectedValue(refused);
        operationServiceStub.update.mockRejectedValue(refused);
        const wrapper = shallowMount(OperationUpdate, { global: mountOptions });
        comp = wrapper.vm;
        comp.operation = { ...operationSampleWithRelationships };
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
            data: { type: CONSTRAINT_VIOLATION_TYPE, fieldErrors: [{ objectName: 'operation', field: 'date', message: 'is refused' }] },
          },
        };
        operationServiceStub.create.mockRejectedValueOnce(refused).mockResolvedValue(operationSample);
        operationServiceStub.update.mockRejectedValueOnce(refused).mockResolvedValue(operationSample);
        const wrapper = shallowMount(OperationUpdate, { global: mountOptions });
        comp = wrapper.vm;
        comp.operation = { ...operationSampleWithRelationships };
        await comp.save();
        await flushPromises();
        // The message of the server stays until the next save.
        expect(comp.v$.date.$invalid).toBe(true);

        // WHEN
        await comp.save();
        await flushPromises();

        // THEN
        expect(operationServiceStub.create.mock.calls.length + operationServiceStub.update.mock.calls.length).toBe(2);
        expect(routerGoMock).toHaveBeenCalledWith(-1);
      });

      it('Should call create service on save for new entity', async () => {
        // GIVEN
        const entity = {};
        operationServiceStub.create.mockResolvedValue(entity);
        const wrapper = shallowMount(OperationUpdate, { global: mountOptions });
        comp = wrapper.vm;
        comp.operation = entity;
        // The save is what is tested: the form is taken as valid, whatever the sample.
        vi.spyOn(comp.v$, '$invalid', 'get').mockReturnValue(false);

        // WHEN
        comp.save();
        await flushPromises();

        // THEN
        expect(operationServiceStub.create).toHaveBeenCalledWith(entity);
        expect(comp.isSaving).toEqual(false);
      });
    });

    describe('Before route enter', () => {
      it('Should retrieve data', async () => {
        // GIVEN
        operationServiceStub.find.mockResolvedValue(operationSample);
        operationServiceStub.retrieve.mockResolvedValue([operationSample]);

        // WHEN
        route = {
          params: {
            operationId: `${operationSample.id}`,
          },
        };
        const wrapper = shallowMount(OperationUpdate, { global: mountOptions });
        comp = wrapper.vm;
        await comp.$nextTick();

        // THEN
        expect(comp.operation).toMatchObject(operationSample);
      });

      it('Should keep the date time of the server', async () => {
        // GIVEN
        operationServiceStub.find.mockResolvedValue({ ...operationSample, date: '2019-10-15T11:42:02Z' });
        operationServiceStub.retrieve.mockResolvedValue([operationSample]);

        // WHEN
        route = {
          params: {
            operationId: `${operationSample.id}`,
          },
        };
        const wrapper = shallowMount(OperationUpdate, { global: mountOptions });
        comp = wrapper.vm;
        await comp.$nextTick();

        // THEN
        expect(comp.operation.date).toBe('2019-10-15T11:42:02Z');
      });

      it('Should load an entity without values', async () => {
        // GIVEN
        // The server gives null for a collection without values.
        const entityWithoutValues = {
          id: 13822,
          labels: null,
        };
        operationServiceStub.find.mockResolvedValue(entityWithoutValues);

        // WHEN
        route = {
          params: {
            operationId: `${operationSample.id}`,
          },
        };
        const wrapper = shallowMount(OperationUpdate, { global: mountOptions });
        comp = wrapper.vm;
        await flushPromises();

        // THEN
        expect(comp.operation).toEqual({
          ...entityWithoutValues,
          labels: [],
        });
      });
    });

    describe('Previous state', () => {
      it('Should go previous state', async () => {
        operationServiceStub.find.mockResolvedValue(operationSample);
        const wrapper = shallowMount(OperationUpdate, { global: mountOptions });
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
        const wrapper = shallowMount(OperationUpdate, { global: mountOptions });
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
        const wrapper = shallowMount(OperationUpdate, { global: mountOptions });
        comp = wrapper.vm;
        await comp.$nextTick();
        const field = wrapper.find('[data-cy="date"]');
        expect(field.classes()).not.toContain('is-touched');

        // WHEN
        await field.trigger('blur');

        // THEN
        expect(field.classes()).toContain('is-touched');
      });

      it('Should mark a relationship once its select is left', async () => {
        // GIVEN
        const wrapper = shallowMount(OperationUpdate, { global: mountOptions });
        comp = wrapper.vm;
        await comp.$nextTick();
        expect(comp.v$.bankAccount.$dirty).toBe(false);

        // WHEN
        await wrapper.find('select[data-cy="bankAccount"]').trigger('blur');

        // THEN
        expect(comp.v$.bankAccount.$dirty).toBe(true);
      });

      it('Should show the validation errors', async () => {
        // GIVEN
        const wrapper = shallowMount(OperationUpdate, { global: mountOptions });
        comp = wrapper.vm;

        // WHEN
        comp.v$.$touch();
        await comp.$nextTick();

        // THEN
        expect(comp.v$.$invalid).toBe(true);
        expect(wrapper.findAll('.text-danger').length).toBeGreaterThan(0);
      });

      it('Should edit and save the entity from the form', async () => {
        // GIVEN
        // A copy: the inputs change the entity, the sample of the other tests stays as it is.
        operationServiceStub.find.mockResolvedValue({ ...operationSampleWithRelationships });
        operationServiceStub.update.mockResolvedValue(operationSample);
        route = {
          params: {
            operationId: `${operationSample.id}`,
          },
        };
        const wrapper = shallowMount(OperationUpdate, { global: mountOptions });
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
        expect(operationServiceStub.update).toHaveBeenCalled();
        expect(routerGoMock).toHaveBeenCalledWith(-1);
      });
    });

    describe('Route changes', () => {
      it('Should load again when the id of the route changes', async () => {
        // GIVEN
        operationServiceStub.find.mockResolvedValue(operationSample);
        route = reactive({ params: { operationId: '123' } });
        const wrapper = shallowMount(OperationUpdate, { global: mountOptions });
        await flushPromises();

        // WHEN
        route.params = { operationId: '456' };
        await flushPromises();

        // THEN
        expect(operationServiceStub.find.mock.calls.map(([id]) => id)).toEqual(['123', '456']);
        expect(operationServiceStub.find.mock.calls[0][1].signal.aborted).toBe(true);

        // WHEN
        route.params = {};
        await flushPromises();

        // THEN
        expect(wrapper.vm.operation.id).toBeUndefined();
      });

      it('Should leave the fields untouched when the id of the route changes', async () => {
        // GIVEN
        operationServiceStub.find.mockResolvedValue(operationSample);
        route = reactive({ params: { operationId: '123' } });
        const wrapper = shallowMount(OperationUpdate, { global: mountOptions });
        await flushPromises();
        wrapper.vm.v$.$touch();
        expect(wrapper.vm.v$.$anyDirty).toBe(true);

        // WHEN
        route.params = { operationId: '456' };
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
            data: { type: CONSTRAINT_VIOLATION_TYPE, fieldErrors: [{ objectName: 'operation', field: 'date', message: 'is refused' }] },
          },
        };
        operationServiceStub.find.mockResolvedValue(operationSampleWithRelationships);
        operationServiceStub.create.mockRejectedValue(refused);
        operationServiceStub.update.mockRejectedValue(refused);
        route = reactive({ params: { operationId: '123' } });
        const wrapper = shallowMount(OperationUpdate, { global: mountOptions });
        await flushPromises();
        await wrapper.vm.save();
        await flushPromises();
        expect(wrapper.vm.v$.date.$externalResults).not.toEqual([]);

        // WHEN
        route.params = { operationId: '456' };
        await flushPromises();

        // THEN
        expect(wrapper.vm.v$.date.$externalResults).toEqual([]);
      });

      it('Should not show the error of an aborted load', async () => {
        // GIVEN
        operationServiceStub.find.mockRejectedValue(new CanceledError());
        const showHttpError = vi.spyOn(alertService, 'showHttpError').mockImplementation(() => {});
        route = { params: { operationId: '123' } };

        // WHEN
        shallowMount(OperationUpdate, { global: mountOptions });
        await flushPromises();

        // THEN
        expect(showHttpError).not.toHaveBeenCalled();
      });
    });

    describe('Errors and defaults', () => {
      it('Should leave for the page not found when the entity to update does not exist', async () => {
        // GIVEN
        operationServiceStub.find.mockRejectedValue({ response: { status: 404 } });
        const showHttpError = vi.spyOn(alertService, 'showHttpError').mockImplementation(() => {});
        route = { params: { operationId: `${operationSample.id}` } };

        // WHEN
        shallowMount(OperationUpdate, { global: mountOptions });
        await flushPromises();

        // THEN
        expect(routerReplaceMock).toHaveBeenCalledWith({ name: 'NotFound' });
        expect(showHttpError).not.toHaveBeenCalledWith({ status: 404 });
      });

      it('Should show the error of a failed load', async () => {
        // GIVEN
        operationServiceStub.find.mockRejectedValue({ response: { status: 500 } });
        const showHttpError = vi.spyOn(alertService, 'showHttpError').mockImplementation(() => {});
        route = {
          params: {
            operationId: `${operationSample.id}`,
          },
        };

        // WHEN
        shallowMount(OperationUpdate, { global: mountOptions });
        await flushPromises();

        // THEN
        expect(showHttpError).toHaveBeenCalledWith({ status: 500 });
      });

      it('Should show the error of a failed save', async () => {
        // GIVEN
        operationServiceStub.update.mockRejectedValue({ response: { status: 500 } });
        operationServiceStub.create.mockRejectedValue({ response: { status: 500 } });
        const showHttpError = vi.spyOn(alertService, 'showHttpError').mockImplementation(() => {});
        const wrapper = shallowMount(OperationUpdate, { global: mountOptions });
        comp = wrapper.vm;

        // WHEN
        comp.operation = operationSample;
        // The save is what is tested: the form is taken as valid, whatever the sample.
        vi.spyOn(comp.v$, '$invalid', 'get').mockReturnValue(false);
        comp.save();
        await flushPromises();
        comp.operation = {};
        vi.spyOn(comp.v$, '$invalid', 'get').mockReturnValue(false);
        comp.save();
        await flushPromises();

        // THEN
        expect(showHttpError).toHaveBeenCalledTimes(2);
        expect(comp.isSaving).toBe(false);
      });

      it('Should show the error of a failed load of the relationships', async () => {
        // GIVEN
        const failedRetrieve = () => ({ retrieve: vi.fn().mockRejectedValue({ response: { status: 500 } }) });
        operationServiceStub.retrieve.mockRejectedValue({ response: { status: 500 } });
        const showHttpError = vi.spyOn(alertService, 'showHttpError').mockImplementation(() => {});

        // WHEN
        shallowMount(OperationUpdate, {
          global: {
            ...mountOptions,
            provide: {
              ...mountOptions.provide,
              [bankAccountServiceKey as symbol]: failedRetrieve,
              [labelServiceKey as symbol]: failedRetrieve,
            },
          },
        });
        await flushPromises();

        // THEN
        expect(showHttpError).toHaveBeenCalledTimes(2);
        expect(showHttpError).toHaveBeenCalledWith({ status: 500 });
      });

      it('Should use the default services', async () => {
        // GIVEN
        const get = vi.spyOn(axios, 'get').mockResolvedValue({ headers: {}, data: [] });

        // WHEN
        const wrapper = shallowMount(OperationUpdate, { global: { ...mountOptions, provide: {}, plugins: [createBootstrap()] } });
        await flushPromises();

        // THEN
        expect(wrapper.vm.operationService()).toBeInstanceOf(OperationService);
        expect(wrapper.vm.alertService).toBeInstanceOf(AlertService);
        get.mockRestore();
      });
    });
  });
});
