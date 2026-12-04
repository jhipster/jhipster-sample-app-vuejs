import { type Mock, afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { reactive } from 'vue';
import { type RouteLocation } from 'vue-router';

import { type MountingOptions, flushPromises, shallowMount } from '@vue/test-utils';
import axios, { CanceledError } from 'axios';
import { createBootstrap } from 'bootstrap-vue-next';
import dayjs from 'dayjs';

import { DATE_TIME_LONG_FORMAT } from '@/composables/date-format';
import { userServiceKey } from '@/entities/user/user.service';
import AlertService, { alertServiceKey } from '@/shared/alert/alert.service';
import { CONSTRAINT_VIOLATION_TYPE } from '@/shared/jhipster/error.constants';
import { contentStub, modelInputStub, triggerAll } from '@/testing/stubs';

import BankAccountMySuffixUpdate from './bank-account-my-suffix-update.vue';
import { type IBankAccountMySuffix } from './bank-account-my-suffix.model';
import BankAccountMySuffixService, { bankAccountServiceKey } from './bank-account-my-suffix.service';

type BankAccountMySuffixUpdateComponentType = InstanceType<typeof BankAccountMySuffixUpdate>;

let route: Partial<RouteLocation>;
const routerGoMock = vi.fn();
const routerReplaceMock = vi.fn();

vi.mock('vue-router', () => ({
  useRoute: () => route,
  useRouter: () => ({ go: routerGoMock, replace: routerReplaceMock }),
}));

const bankAccountSample: IBankAccountMySuffix = {
  ...{
    id: 13483,
    name: 'gigantic',
    bankNumber: 26581,
    agencyNumber: 20772,
    lastOperationDuration: 12307.24,
    meanOperationDuration: 1935.16,
    balance: 17731.49,
    openingDay: '2015-08-04',
    lastOperationDate: '2015-08-04T23:49',
    active: true,
    accountType: 'CHECKING',
    attachment: '../fake-data/blob/hipster.png',
    attachmentContentType: 'unknown',
    description: '../fake-data/blob/hipster.txt',
  },
  id: 22720,
};
const userOption = { id: 3944 };
const bankAccountSampleWithRelationships = {
  ...bankAccountSample,
  user: userOption,
};

describe('Component Tests', () => {
  let mountOptions: NonNullable<MountingOptions<BankAccountMySuffixUpdateComponentType>['global']>;
  let alertService: AlertService;

  describe('BankAccountMySuffix Management Update Component', () => {
    let comp: BankAccountMySuffixUpdateComponentType;
    let bankAccountServiceStub: Record<string, Mock>;

    beforeEach(() => {
      route = {};
      bankAccountServiceStub = {
        retrieve: vi.fn(),
        find: vi.fn(),
        update: vi.fn(),
        create: vi.fn(),
      };
      bankAccountServiceStub.retrieve.mockResolvedValueOnce([]);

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
          [bankAccountServiceKey as symbol]: () => bankAccountServiceStub,
          [userServiceKey as symbol]: () => ({
            retrieve: vi.fn().mockResolvedValue({ data: [userOption] }),
          }),
        },
      };
    });

    afterEach(() => {
      vi.resetAllMocks();
    });

    describe('load', () => {
      beforeEach(() => {
        const wrapper = shallowMount(BankAccountMySuffixUpdate, { global: mountOptions });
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
        const { promise, resolve } = Promise.withResolvers<typeof bankAccountSample>();
        bankAccountServiceStub.find.mockReturnValue(promise);
        route = { params: { bankAccountId: '123' } };

        // WHEN
        const wrapper = shallowMount(BankAccountMySuffixUpdate, { global: mountOptions });

        // THEN
        expect(wrapper.find('[data-cy="entityCreateSaveButton"]').attributes('disabled')).toBeDefined();

        // WHEN
        resolve(bankAccountSample);
        await flushPromises();

        // THEN
        expect(wrapper.vm.isLoading).toBe(false);
      });

      it('Should call update service on save for existing entity', async () => {
        // GIVEN
        const wrapper = shallowMount(BankAccountMySuffixUpdate, { global: mountOptions });
        comp = wrapper.vm;
        comp.bankAccount = bankAccountSample;
        // The save is what is tested: the form is taken as valid, whatever the sample.
        vi.spyOn(comp.v$, '$invalid', 'get').mockReturnValue(false);
        bankAccountServiceStub.update.mockResolvedValue(bankAccountSample);

        // WHEN
        comp.save();
        await flushPromises();

        // THEN
        expect(bankAccountServiceStub.update).toHaveBeenCalledWith(bankAccountSample);
        expect(comp.isSaving).toEqual(false);
      });

      it('Should mark the fields of an invalid form instead of saving it', async () => {
        // GIVEN
        const wrapper = shallowMount(BankAccountMySuffixUpdate, { global: mountOptions });
        comp = wrapper.vm;
        vi.spyOn(comp.v$, '$invalid', 'get').mockReturnValue(true);
        const touch = vi.spyOn(comp.v$, '$touch');

        // WHEN
        await comp.save();

        // THEN
        expect(touch).toHaveBeenCalled();
        expect(bankAccountServiceStub.create).not.toHaveBeenCalled();
        expect(bankAccountServiceStub.update).not.toHaveBeenCalled();
      });

      it('Should show under each field the message of the server that refused it', async () => {
        // GIVEN
        const properties = [
          'name',
          'bankNumber',
          'agencyNumber',
          'lastOperationDuration',
          'meanOperationDuration',
          'balance',
          'openingDay',
          'lastOperationDate',
          'active',
          'accountType',
          'attachment',
          'description',
          'user',
        ];
        vi.spyOn(alertService, 'showHttpError').mockImplementation(() => {});
        vi.spyOn(alertService, 'getFieldErrorMessage').mockImplementation(({ field }) => `${field} is refused`);
        const refused = {
          response: {
            status: 400,
            data: {
              type: CONSTRAINT_VIOLATION_TYPE,
              fieldErrors: properties.map(field => ({ objectName: 'bankAccount', field, message: 'is refused' })),
            },
          },
        };
        bankAccountServiceStub.create.mockRejectedValue(refused);
        bankAccountServiceStub.update.mockRejectedValue(refused);
        const wrapper = shallowMount(BankAccountMySuffixUpdate, { global: mountOptions });
        comp = wrapper.vm;
        comp.bankAccount = { ...bankAccountSampleWithRelationships };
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
            data: { type: CONSTRAINT_VIOLATION_TYPE, fieldErrors: [{ objectName: 'bankAccount', field: 'name', message: 'is refused' }] },
          },
        };
        bankAccountServiceStub.create.mockRejectedValueOnce(refused).mockResolvedValue(bankAccountSample);
        bankAccountServiceStub.update.mockRejectedValueOnce(refused).mockResolvedValue(bankAccountSample);
        const wrapper = shallowMount(BankAccountMySuffixUpdate, { global: mountOptions });
        comp = wrapper.vm;
        comp.bankAccount = { ...bankAccountSampleWithRelationships };
        await comp.save();
        await flushPromises();
        // The message of the server stays until the next save.
        expect(comp.v$.name.$invalid).toBe(true);

        // WHEN
        await comp.save();
        await flushPromises();

        // THEN
        expect(bankAccountServiceStub.create.mock.calls.length + bankAccountServiceStub.update.mock.calls.length).toBe(2);
        expect(routerGoMock).toHaveBeenCalledWith(-1);
      });

      it('Should call create service on save for new entity', async () => {
        // GIVEN
        const entity = {};
        bankAccountServiceStub.create.mockResolvedValue(entity);
        const wrapper = shallowMount(BankAccountMySuffixUpdate, { global: mountOptions });
        comp = wrapper.vm;
        comp.bankAccount = entity;
        // The save is what is tested: the form is taken as valid, whatever the sample.
        vi.spyOn(comp.v$, '$invalid', 'get').mockReturnValue(false);

        // WHEN
        comp.save();
        await flushPromises();

        // THEN
        expect(bankAccountServiceStub.create).toHaveBeenCalledWith(entity);
        expect(comp.isSaving).toEqual(false);
      });
    });

    describe('Before route enter', () => {
      it('Should retrieve data', async () => {
        // GIVEN
        bankAccountServiceStub.find.mockResolvedValue(bankAccountSample);
        bankAccountServiceStub.retrieve.mockResolvedValue([bankAccountSample]);

        // WHEN
        route = {
          params: {
            bankAccountId: `${bankAccountSample.id}`,
          },
        };
        const wrapper = shallowMount(BankAccountMySuffixUpdate, { global: mountOptions });
        comp = wrapper.vm;
        await comp.$nextTick();

        // THEN
        expect(comp.bankAccount).toMatchObject(bankAccountSample);
      });

      it('Should keep the date time of the server', async () => {
        // GIVEN
        bankAccountServiceStub.find.mockResolvedValue({ ...bankAccountSample, lastOperationDate: '2019-10-15T11:42:02Z' });
        bankAccountServiceStub.retrieve.mockResolvedValue([bankAccountSample]);

        // WHEN
        route = {
          params: {
            bankAccountId: `${bankAccountSample.id}`,
          },
        };
        const wrapper = shallowMount(BankAccountMySuffixUpdate, { global: mountOptions });
        comp = wrapper.vm;
        await comp.$nextTick();

        // THEN
        expect(comp.bankAccount.lastOperationDate).toBe('2019-10-15T11:42:02Z');
      });

      it('Should load an entity without values', async () => {
        // GIVEN
        // The server gives null for a collection without values.
        const entityWithoutValues = {
          id: 22720,
        };
        bankAccountServiceStub.find.mockResolvedValue(entityWithoutValues);

        // WHEN
        route = {
          params: {
            bankAccountId: `${bankAccountSample.id}`,
          },
        };
        const wrapper = shallowMount(BankAccountMySuffixUpdate, { global: mountOptions });
        comp = wrapper.vm;
        await flushPromises();

        // THEN
        expect(comp.bankAccount).toEqual(entityWithoutValues);
      });
    });

    describe('Previous state', () => {
      it('Should go previous state', async () => {
        bankAccountServiceStub.find.mockResolvedValue(bankAccountSample);
        const wrapper = shallowMount(BankAccountMySuffixUpdate, { global: mountOptions });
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
        const wrapper = shallowMount(BankAccountMySuffixUpdate, { global: mountOptions });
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
        const wrapper = shallowMount(BankAccountMySuffixUpdate, { global: mountOptions });
        comp = wrapper.vm;
        await comp.$nextTick();
        const field = wrapper.find('[data-cy="name"]');
        expect(field.classes()).not.toContain('is-touched');

        // WHEN
        await field.trigger('blur');

        // THEN
        expect(field.classes()).toContain('is-touched');
      });

      it('Should mark a blob once its file changes', async () => {
        // GIVEN
        const wrapper = shallowMount(BankAccountMySuffixUpdate, { global: mountOptions });
        comp = wrapper.vm;
        await comp.$nextTick();
        expect(comp.v$.attachment.$dirty).toBe(false);

        // WHEN
        await wrapper.find('#file_attachment').trigger('change');

        // THEN
        expect(comp.v$.attachment.$dirty).toBe(true);
      });

      it('Should mark a relationship once its select is left', async () => {
        // GIVEN
        const wrapper = shallowMount(BankAccountMySuffixUpdate, { global: mountOptions });
        comp = wrapper.vm;
        await comp.$nextTick();
        expect(comp.v$.user.$dirty).toBe(false);

        // WHEN
        await wrapper.find('select[data-cy="user"]').trigger('blur');

        // THEN
        expect(comp.v$.user.$dirty).toBe(true);
      });

      it('Should show the validation errors', async () => {
        // GIVEN
        const wrapper = shallowMount(BankAccountMySuffixUpdate, { global: mountOptions });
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
        bankAccountServiceStub.find.mockResolvedValue({ ...bankAccountSampleWithRelationships });
        bankAccountServiceStub.update.mockResolvedValue(bankAccountSample);
        route = {
          params: {
            bankAccountId: `${bankAccountSample.id}`,
          },
        };
        const wrapper = shallowMount(BankAccountMySuffixUpdate, { global: mountOptions });
        comp = wrapper.vm;
        await flushPromises();
        vi.stubGlobal('atob', () => '');
        const open = vi.spyOn(globalThis, 'open').mockReturnValue(null);

        // WHEN
        await triggerAll(wrapper, 'input:not([type="file"]), textarea', 'input');
        await triggerAll(wrapper, 'input, select', 'change');
        await triggerAll(wrapper, 'input, select, textarea', 'blur');
        await triggerAll(wrapper, 'a', 'click');
        await triggerAll(wrapper, 'button[type="button"]', 'click');
        // The save is what is tested: the form is taken as valid, whatever the values the inputs took.
        vi.spyOn(comp.v$, '$invalid', 'get').mockReturnValue(false);
        await wrapper.find('form').trigger('submit');
        await flushPromises();

        // THEN
        expect(bankAccountServiceStub.update).toHaveBeenCalled();
        expect(routerGoMock).toHaveBeenCalledWith(-1);
        expect(open).toHaveBeenCalled();
      });
    });

    describe('Route changes', () => {
      it('Should load again when the id of the route changes', async () => {
        // GIVEN
        bankAccountServiceStub.find.mockResolvedValue(bankAccountSample);
        route = reactive({ params: { bankAccountId: '123' } });
        const wrapper = shallowMount(BankAccountMySuffixUpdate, { global: mountOptions });
        await flushPromises();

        // WHEN
        route.params = { bankAccountId: '456' };
        await flushPromises();

        // THEN
        expect(bankAccountServiceStub.find.mock.calls.map(([id]) => id)).toEqual(['123', '456']);
        expect(bankAccountServiceStub.find.mock.calls[0][1].signal.aborted).toBe(true);

        // WHEN
        route.params = {};
        await flushPromises();

        // THEN
        expect(wrapper.vm.bankAccount.id).toBeUndefined();
      });

      it('Should leave the fields untouched when the id of the route changes', async () => {
        // GIVEN
        bankAccountServiceStub.find.mockResolvedValue(bankAccountSample);
        route = reactive({ params: { bankAccountId: '123' } });
        const wrapper = shallowMount(BankAccountMySuffixUpdate, { global: mountOptions });
        await flushPromises();
        wrapper.vm.v$.$touch();
        expect(wrapper.vm.v$.$anyDirty).toBe(true);

        // WHEN
        route.params = { bankAccountId: '456' };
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
            data: { type: CONSTRAINT_VIOLATION_TYPE, fieldErrors: [{ objectName: 'bankAccount', field: 'name', message: 'is refused' }] },
          },
        };
        bankAccountServiceStub.find.mockResolvedValue(bankAccountSampleWithRelationships);
        bankAccountServiceStub.create.mockRejectedValue(refused);
        bankAccountServiceStub.update.mockRejectedValue(refused);
        route = reactive({ params: { bankAccountId: '123' } });
        const wrapper = shallowMount(BankAccountMySuffixUpdate, { global: mountOptions });
        await flushPromises();
        await wrapper.vm.save();
        await flushPromises();
        expect(wrapper.vm.v$.name.$externalResults).not.toEqual([]);

        // WHEN
        route.params = { bankAccountId: '456' };
        await flushPromises();

        // THEN
        expect(wrapper.vm.v$.name.$externalResults).toEqual([]);
      });

      it('Should not show the error of an aborted load', async () => {
        // GIVEN
        bankAccountServiceStub.find.mockRejectedValue(new CanceledError());
        const showHttpError = vi.spyOn(alertService, 'showHttpError').mockImplementation(() => {});
        route = { params: { bankAccountId: '123' } };

        // WHEN
        shallowMount(BankAccountMySuffixUpdate, { global: mountOptions });
        await flushPromises();

        // THEN
        expect(showHttpError).not.toHaveBeenCalled();
      });
    });

    describe('Errors and defaults', () => {
      it('Should leave for the page not found when the entity to update does not exist', async () => {
        // GIVEN
        bankAccountServiceStub.find.mockRejectedValue({ response: { status: 404 } });
        const showHttpError = vi.spyOn(alertService, 'showHttpError').mockImplementation(() => {});
        route = { params: { bankAccountId: `${bankAccountSample.id}` } };

        // WHEN
        shallowMount(BankAccountMySuffixUpdate, { global: mountOptions });
        await flushPromises();

        // THEN
        expect(routerReplaceMock).toHaveBeenCalledWith({ name: 'NotFound' });
        expect(showHttpError).not.toHaveBeenCalledWith({ status: 404 });
      });

      it('Should show the error of a failed load', async () => {
        // GIVEN
        bankAccountServiceStub.find.mockRejectedValue({ response: { status: 500 } });
        const showHttpError = vi.spyOn(alertService, 'showHttpError').mockImplementation(() => {});
        route = {
          params: {
            bankAccountId: `${bankAccountSample.id}`,
          },
        };

        // WHEN
        shallowMount(BankAccountMySuffixUpdate, { global: mountOptions });
        await flushPromises();

        // THEN
        expect(showHttpError).toHaveBeenCalledWith({ status: 500 });
      });

      it('Should show the error of a failed save', async () => {
        // GIVEN
        bankAccountServiceStub.update.mockRejectedValue({ response: { status: 500 } });
        bankAccountServiceStub.create.mockRejectedValue({ response: { status: 500 } });
        const showHttpError = vi.spyOn(alertService, 'showHttpError').mockImplementation(() => {});
        const wrapper = shallowMount(BankAccountMySuffixUpdate, { global: mountOptions });
        comp = wrapper.vm;

        // WHEN
        comp.bankAccount = bankAccountSample;
        // The save is what is tested: the form is taken as valid, whatever the sample.
        vi.spyOn(comp.v$, '$invalid', 'get').mockReturnValue(false);
        comp.save();
        await flushPromises();
        comp.bankAccount = {};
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
        bankAccountServiceStub.retrieve.mockRejectedValue({ response: { status: 500 } });
        const showHttpError = vi.spyOn(alertService, 'showHttpError').mockImplementation(() => {});

        // WHEN
        shallowMount(BankAccountMySuffixUpdate, {
          global: {
            ...mountOptions,
            provide: {
              ...mountOptions.provide,
              [userServiceKey as symbol]: failedRetrieve,
            },
          },
        });
        await flushPromises();

        // THEN
        expect(showHttpError).toHaveBeenCalledTimes(1);
        expect(showHttpError).toHaveBeenCalledWith({ status: 500 });
      });

      it('Should use the default services', async () => {
        // GIVEN
        const get = vi.spyOn(axios, 'get').mockResolvedValue({ headers: {}, data: [] });

        // WHEN
        const wrapper = shallowMount(BankAccountMySuffixUpdate, { global: { ...mountOptions, provide: {}, plugins: [createBootstrap()] } });
        await flushPromises();

        // THEN
        expect(wrapper.vm.bankAccountService()).toBeInstanceOf(BankAccountMySuffixService);
        expect(wrapper.vm.alertService).toBeInstanceOf(AlertService);
        expect(wrapper.vm.currentLanguage).toBe(navigator.language);
        get.mockRestore();
      });

      it('Should default to the native language', () => {
        // GIVEN
        const language = vi.spyOn(navigator, 'language', 'get').mockReturnValue(undefined as unknown as string);

        // WHEN
        const wrapper = shallowMount(BankAccountMySuffixUpdate, { global: mountOptions });

        // THEN
        expect(wrapper.vm.currentLanguage).toBe('en');
        language.mockRestore();
      });
    });
  });
});
