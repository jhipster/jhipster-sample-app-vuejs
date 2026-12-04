import { type Mock, afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { reactive } from 'vue';
import { type RouteLocation } from 'vue-router';

import { type MountingOptions, flushPromises, shallowMount } from '@vue/test-utils';
import axios, { CanceledError } from 'axios';
import { createBootstrap } from 'bootstrap-vue-next';

import { authorityServiceKey } from '@/entities/admin/authority/authority.service';
import AlertService, { alertServiceKey } from '@/shared/alert/alert.service';
import { CONSTRAINT_VIOLATION_TYPE } from '@/shared/jhipster/error.constants';
import { contentStub, modelInputStub, triggerAll } from '@/testing/stubs';

import UserManagementUpdate from './user-management-update.vue';
import { type IUserManagement } from './user-management.model';
import UserManagementService, { userManagementServiceKey } from './user-management.service';

type UserManagementUpdateComponentType = InstanceType<typeof UserManagementUpdate>;

let route: Partial<RouteLocation>;
const routerGoMock = vi.fn();
const routerReplaceMock = vi.fn();

vi.mock('vue-router', () => ({
  useRoute: () => route,
  useRouter: () => ({ go: routerGoMock, replace: routerReplaceMock }),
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
  authorities: [authorityOption.name],
};

describe('Component Tests', () => {
  let mountOptions: NonNullable<MountingOptions<UserManagementUpdateComponentType>['global']>;
  let alertService: AlertService;

  describe('UserManagement Management Update Component', () => {
    let comp: UserManagementUpdateComponentType;
    let userManagementServiceStub: Record<string, Mock>;

    beforeEach(() => {
      route = {};
      userManagementServiceStub = {
        retrieve: vi.fn(),
        find: vi.fn(),
        update: vi.fn(),
        create: vi.fn(),
      };
      userManagementServiceStub.retrieve.mockResolvedValueOnce([]);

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
          [userManagementServiceKey as symbol]: () => userManagementServiceStub,
          [authorityServiceKey as symbol]: () => ({
            retrieve: vi.fn().mockResolvedValue({ data: [authorityOption] }),
          }),
        },
      };
    });

    afterEach(() => {
      vi.resetAllMocks();
    });

    describe('save', () => {
      it('Should not allow saving while the entity loads', async () => {
        // GIVEN
        const { promise, resolve } = Promise.withResolvers<typeof userManagementSample>();
        userManagementServiceStub.find.mockReturnValue(promise);
        route = { params: { userManagementId: '123' } };

        // WHEN
        const wrapper = shallowMount(UserManagementUpdate, { global: mountOptions });

        // THEN
        expect(wrapper.find('[data-cy="entityCreateSaveButton"]').attributes('disabled')).toBeDefined();

        // WHEN
        resolve(userManagementSample);
        await flushPromises();

        // THEN
        expect(wrapper.vm.isLoading).toBe(false);
      });

      it('Should call update service on save for existing entity', async () => {
        // GIVEN
        const wrapper = shallowMount(UserManagementUpdate, { global: mountOptions });
        comp = wrapper.vm;
        comp.userManagement = userManagementSample;
        // The save is what is tested: the form is taken as valid, whatever the sample.
        vi.spyOn(comp.v$, '$invalid', 'get').mockReturnValue(false);
        userManagementServiceStub.update.mockResolvedValue(userManagementSample);

        // WHEN
        comp.save();
        await flushPromises();

        // THEN
        expect(userManagementServiceStub.update).toHaveBeenCalledWith(userManagementSample);
        expect(comp.isSaving).toEqual(false);
      });

      it('Should mark the fields of an invalid form instead of saving it', async () => {
        // GIVEN
        const wrapper = shallowMount(UserManagementUpdate, { global: mountOptions });
        comp = wrapper.vm;
        vi.spyOn(comp.v$, '$invalid', 'get').mockReturnValue(true);
        const touch = vi.spyOn(comp.v$, '$touch');

        // WHEN
        await comp.save();

        // THEN
        expect(touch).toHaveBeenCalled();
        expect(userManagementServiceStub.create).not.toHaveBeenCalled();
        expect(userManagementServiceStub.update).not.toHaveBeenCalled();
      });

      it('Should show under each field the message of the server that refused it', async () => {
        // GIVEN
        const properties = ['login', 'firstName', 'lastName', 'email', 'activated', 'langKey', 'authorities'];
        vi.spyOn(alertService, 'showHttpError').mockImplementation(() => {});
        vi.spyOn(alertService, 'getFieldErrorMessage').mockImplementation(({ field }) => `${field} is refused`);
        const refused = {
          response: {
            status: 400,
            data: {
              type: CONSTRAINT_VIOLATION_TYPE,
              fieldErrors: properties.map(field => ({ objectName: 'userManagement', field, message: 'is refused' })),
            },
          },
        };
        userManagementServiceStub.create.mockRejectedValue(refused);
        userManagementServiceStub.update.mockRejectedValue(refused);
        const wrapper = shallowMount(UserManagementUpdate, { global: mountOptions });
        comp = wrapper.vm;
        comp.userManagement = { ...userManagementSampleWithRelationships };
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
            data: {
              type: CONSTRAINT_VIOLATION_TYPE,
              fieldErrors: [{ objectName: 'userManagement', field: 'login', message: 'is refused' }],
            },
          },
        };
        userManagementServiceStub.create.mockRejectedValueOnce(refused).mockResolvedValue(userManagementSample);
        userManagementServiceStub.update.mockRejectedValueOnce(refused).mockResolvedValue(userManagementSample);
        const wrapper = shallowMount(UserManagementUpdate, { global: mountOptions });
        comp = wrapper.vm;
        comp.userManagement = { ...userManagementSampleWithRelationships };
        await comp.save();
        await flushPromises();
        // The message of the server stays until the next save.
        expect(comp.v$.login.$invalid).toBe(true);

        // WHEN
        await comp.save();
        await flushPromises();

        // THEN
        expect(userManagementServiceStub.create.mock.calls.length + userManagementServiceStub.update.mock.calls.length).toBe(2);
        expect(routerGoMock).toHaveBeenCalledWith(-1);
      });

      it('Should call create service on save for new entity', async () => {
        // GIVEN
        const entity = {};
        userManagementServiceStub.create.mockResolvedValue(entity);
        const wrapper = shallowMount(UserManagementUpdate, { global: mountOptions });
        comp = wrapper.vm;
        comp.userManagement = entity;
        // The save is what is tested: the form is taken as valid, whatever the sample.
        vi.spyOn(comp.v$, '$invalid', 'get').mockReturnValue(false);

        // WHEN
        comp.save();
        await flushPromises();

        // THEN
        expect(userManagementServiceStub.create).toHaveBeenCalledWith(entity);
        expect(comp.isSaving).toEqual(false);
      });
    });

    describe('Before route enter', () => {
      it('Should retrieve data', async () => {
        // GIVEN
        userManagementServiceStub.find.mockResolvedValue(userManagementSample);
        userManagementServiceStub.retrieve.mockResolvedValue([userManagementSample]);

        // WHEN
        route = {
          params: {
            userManagementId: `${userManagementSample.login}`,
          },
        };
        const wrapper = shallowMount(UserManagementUpdate, { global: mountOptions });
        comp = wrapper.vm;
        await comp.$nextTick();

        // THEN
        expect(comp.userManagement).toMatchObject(userManagementSample);
      });

      it('Should keep the date time of the server', async () => {
        // GIVEN
        userManagementServiceStub.find.mockResolvedValue({ ...userManagementSample, createdDate: '2019-10-15T11:42:02Z' });
        userManagementServiceStub.retrieve.mockResolvedValue([userManagementSample]);

        // WHEN
        route = {
          params: {
            userManagementId: `${userManagementSample.login}`,
          },
        };
        const wrapper = shallowMount(UserManagementUpdate, { global: mountOptions });
        comp = wrapper.vm;
        await comp.$nextTick();

        // THEN
        expect(comp.userManagement.createdDate).toBe('2019-10-15T11:42:02Z');
      });

      it('Should load an entity without values', async () => {
        // GIVEN
        // The server gives null for a collection without values.
        const entityWithoutValues = {
          login: 'Ozella.Kertzmann',
          authorities: null,
        };
        userManagementServiceStub.find.mockResolvedValue(entityWithoutValues);

        // WHEN
        route = {
          params: {
            userManagementId: `${userManagementSample.login}`,
          },
        };
        const wrapper = shallowMount(UserManagementUpdate, { global: mountOptions });
        comp = wrapper.vm;
        await flushPromises();

        // THEN
        expect(comp.userManagement).toEqual({
          ...entityWithoutValues,
          authorities: [],
        });
      });
    });

    describe('Previous state', () => {
      it('Should go previous state', async () => {
        userManagementServiceStub.find.mockResolvedValue(userManagementSample);
        const wrapper = shallowMount(UserManagementUpdate, { global: mountOptions });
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
        const wrapper = shallowMount(UserManagementUpdate, { global: mountOptions });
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
        const wrapper = shallowMount(UserManagementUpdate, { global: mountOptions });
        comp = wrapper.vm;
        await comp.$nextTick();
        const field = wrapper.find('[data-cy="firstName"]');
        expect(field.classes()).not.toContain('is-touched');

        // WHEN
        await field.trigger('blur');

        // THEN
        expect(field.classes()).toContain('is-touched');
      });

      it('Should mark a relationship once its select is left', async () => {
        // GIVEN
        const wrapper = shallowMount(UserManagementUpdate, { global: mountOptions });
        comp = wrapper.vm;
        await comp.$nextTick();
        expect(comp.v$.authorities.$dirty).toBe(false);

        // WHEN
        await wrapper.find('select[data-cy="authority"]').trigger('blur');

        // THEN
        expect(comp.v$.authorities.$dirty).toBe(true);
      });

      it('Should show the validation errors', async () => {
        // GIVEN
        const wrapper = shallowMount(UserManagementUpdate, { global: mountOptions });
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
        const wrapper = shallowMount(UserManagementUpdate, { global: mountOptions });
        comp = wrapper.vm;

        // WHEN
        Object.assign(comp.userManagement, {
          login: 'x'.repeat(51),
          firstName: 'x'.repeat(51),
          lastName: 'x'.repeat(51),
          email: 'x'.repeat(192),
          langKey: 'x'.repeat(11),
        });
        comp.v$.$touch();
        await comp.$nextTick();

        // THEN
        expect(comp.v$.login.$invalid).toBe(true);
        expect(comp.v$.firstName.$invalid).toBe(true);
        expect(comp.v$.lastName.$invalid).toBe(true);
        expect(comp.v$.email.$invalid).toBe(true);
        expect(comp.v$.langKey.$invalid).toBe(true);
        expect(wrapper.findAll('.text-danger').length).toBeGreaterThanOrEqual(5);
      });

      it('Should edit and save the entity from the form', async () => {
        // GIVEN
        // A copy: the inputs change the entity, the sample of the other tests stays as it is.
        userManagementServiceStub.find.mockResolvedValue({ ...userManagementSampleWithRelationships });
        userManagementServiceStub.update.mockResolvedValue(userManagementSample);
        route = {
          params: {
            userManagementId: `${userManagementSample.login}`,
          },
        };
        const wrapper = shallowMount(UserManagementUpdate, { global: mountOptions });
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
        expect(userManagementServiceStub.update).toHaveBeenCalled();
        expect(routerGoMock).toHaveBeenCalledWith(-1);
      });
    });

    describe('Login validation', () => {
      it.each(['jhi', 'jhi@pster.net', 'jhi+tag@pster.net', 'jhi.pster@mail.pster.net'])('Should accept the login %s', async login => {
        // GIVEN
        const wrapper = shallowMount(UserManagementUpdate, { global: mountOptions });
        comp = wrapper.vm;

        // WHEN
        comp.userManagement.login = login;
        await comp.$nextTick();

        // THEN
        expect(comp.v$.login.$invalid).toBe(false);
      });

      it('Should reject a login with invalid characters', async () => {
        // GIVEN
        const wrapper = shallowMount(UserManagementUpdate, { global: mountOptions });
        comp = wrapper.vm;

        // WHEN
        comp.userManagement.login = 'jhi pster';
        await comp.$nextTick();

        // THEN
        expect(comp.v$.login.$invalid).toBe(true);
      });
    });

    describe('Route changes', () => {
      it('Should load again when the id of the route changes', async () => {
        // GIVEN
        userManagementServiceStub.find.mockResolvedValue(userManagementSample);
        route = reactive({ params: { userManagementId: '123' } });
        const wrapper = shallowMount(UserManagementUpdate, { global: mountOptions });
        await flushPromises();

        // WHEN
        route.params = { userManagementId: '456' };
        await flushPromises();

        // THEN
        expect(userManagementServiceStub.find.mock.calls.map(([id]) => id)).toEqual(['123', '456']);
        expect(userManagementServiceStub.find.mock.calls[0][1].signal.aborted).toBe(true);

        // WHEN
        route.params = {};
        await flushPromises();

        // THEN
        expect(wrapper.vm.userManagement.login).toBeUndefined();
      });

      it('Should leave the fields untouched when the id of the route changes', async () => {
        // GIVEN
        userManagementServiceStub.find.mockResolvedValue(userManagementSample);
        route = reactive({ params: { userManagementId: '123' } });
        const wrapper = shallowMount(UserManagementUpdate, { global: mountOptions });
        await flushPromises();
        wrapper.vm.v$.$touch();
        expect(wrapper.vm.v$.$anyDirty).toBe(true);

        // WHEN
        route.params = { userManagementId: '456' };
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
            data: {
              type: CONSTRAINT_VIOLATION_TYPE,
              fieldErrors: [{ objectName: 'userManagement', field: 'login', message: 'is refused' }],
            },
          },
        };
        userManagementServiceStub.find.mockResolvedValue(userManagementSampleWithRelationships);
        userManagementServiceStub.create.mockRejectedValue(refused);
        userManagementServiceStub.update.mockRejectedValue(refused);
        route = reactive({ params: { userManagementId: '123' } });
        const wrapper = shallowMount(UserManagementUpdate, { global: mountOptions });
        await flushPromises();
        await wrapper.vm.save();
        await flushPromises();
        expect(wrapper.vm.v$.login.$externalResults).not.toEqual([]);

        // WHEN
        route.params = { userManagementId: '456' };
        await flushPromises();

        // THEN
        expect(wrapper.vm.v$.login.$externalResults).toEqual([]);
      });

      it('Should not show the error of an aborted load', async () => {
        // GIVEN
        userManagementServiceStub.find.mockRejectedValue(new CanceledError());
        const showHttpError = vi.spyOn(alertService, 'showHttpError').mockImplementation(() => {});
        route = { params: { userManagementId: '123' } };

        // WHEN
        shallowMount(UserManagementUpdate, { global: mountOptions });
        await flushPromises();

        // THEN
        expect(showHttpError).not.toHaveBeenCalled();
      });
    });

    describe('Errors and defaults', () => {
      it('Should leave for the page not found when the entity to update does not exist', async () => {
        // GIVEN
        userManagementServiceStub.find.mockRejectedValue({ response: { status: 404 } });
        const showHttpError = vi.spyOn(alertService, 'showHttpError').mockImplementation(() => {});
        route = { params: { userManagementId: `${userManagementSample.login}` } };

        // WHEN
        shallowMount(UserManagementUpdate, { global: mountOptions });
        await flushPromises();

        // THEN
        expect(routerReplaceMock).toHaveBeenCalledWith({ name: 'NotFound' });
        expect(showHttpError).not.toHaveBeenCalledWith({ status: 404 });
      });

      it('Should show the error of a failed load', async () => {
        // GIVEN
        userManagementServiceStub.find.mockRejectedValue({ response: { status: 500 } });
        const showHttpError = vi.spyOn(alertService, 'showHttpError').mockImplementation(() => {});
        route = {
          params: {
            userManagementId: `${userManagementSample.login}`,
          },
        };

        // WHEN
        shallowMount(UserManagementUpdate, { global: mountOptions });
        await flushPromises();

        // THEN
        expect(showHttpError).toHaveBeenCalledWith({ status: 500 });
      });

      it('Should show the error of a failed save', async () => {
        // GIVEN
        userManagementServiceStub.update.mockRejectedValue({ response: { status: 500 } });
        userManagementServiceStub.create.mockRejectedValue({ response: { status: 500 } });
        const showHttpError = vi.spyOn(alertService, 'showHttpError').mockImplementation(() => {});
        const wrapper = shallowMount(UserManagementUpdate, { global: mountOptions });
        comp = wrapper.vm;

        // WHEN
        comp.userManagement = userManagementSample;
        // The save is what is tested: the form is taken as valid, whatever the sample.
        vi.spyOn(comp.v$, '$invalid', 'get').mockReturnValue(false);
        comp.save();
        await flushPromises();
        comp.userManagement = {};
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
        userManagementServiceStub.retrieve.mockRejectedValue({ response: { status: 500 } });
        const showHttpError = vi.spyOn(alertService, 'showHttpError').mockImplementation(() => {});

        // WHEN
        shallowMount(UserManagementUpdate, {
          global: {
            ...mountOptions,
            provide: {
              ...mountOptions.provide,
              [authorityServiceKey as symbol]: failedRetrieve,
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
        const wrapper = shallowMount(UserManagementUpdate, { global: { ...mountOptions, provide: {}, plugins: [createBootstrap()] } });
        await flushPromises();

        // THEN
        expect(wrapper.vm.userManagementService()).toBeInstanceOf(UserManagementService);
        expect(wrapper.vm.alertService).toBeInstanceOf(AlertService);
        get.mockRestore();
      });
    });
  });
});
