import { type Mock, afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { reactive } from 'vue';
import { type RouteLocation } from 'vue-router';

import { type MountingOptions, flushPromises, shallowMount } from '@vue/test-utils';
import axios, { CanceledError } from 'axios';
import { createBootstrap } from 'bootstrap-vue-next';

import AlertService, { alertServiceKey } from '@/shared/alert/alert.service';
import { CONSTRAINT_VIOLATION_TYPE } from '@/shared/jhipster/error.constants';
import { contentStub, modelInputStub, triggerAll } from '@/testing/stubs';

import AuthorityUpdate from './authority-update.vue';
import { type IAuthority } from './authority.model';
import AuthorityService, { authorityServiceKey } from './authority.service';

type AuthorityUpdateComponentType = InstanceType<typeof AuthorityUpdate>;

let route: Partial<RouteLocation>;
const routerGoMock = vi.fn();
const routerReplaceMock = vi.fn();

vi.mock('vue-router', () => ({
  useRoute: () => route,
  useRouter: () => ({ go: routerGoMock, replace: routerReplaceMock }),
}));

const authoritySample: IAuthority = {
  ...{
    name: '13e08196-c7f7-4f05-9df5-047fea2afaa7',
  },
  name: '572a7ecc-bf76-43f4-8026-46b42fba586d',
};

describe('Component Tests', () => {
  let mountOptions: NonNullable<MountingOptions<AuthorityUpdateComponentType>['global']>;
  let alertService: AlertService;

  describe('Authority Management Update Component', () => {
    let comp: AuthorityUpdateComponentType;
    let authorityServiceStub: Record<string, Mock>;

    beforeEach(() => {
      route = {};
      authorityServiceStub = {
        retrieve: vi.fn(),
        find: vi.fn(),
        update: vi.fn(),
        create: vi.fn(),
      };
      authorityServiceStub.retrieve.mockResolvedValueOnce([]);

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
          [authorityServiceKey as symbol]: () => authorityServiceStub,
        },
      };
    });

    afterEach(() => {
      vi.resetAllMocks();
    });

    describe('save', () => {
      it('Should not allow saving while the entity loads', async () => {
        // GIVEN
        const { promise, resolve } = Promise.withResolvers<typeof authoritySample>();
        authorityServiceStub.find.mockReturnValue(promise);
        route = { params: { authorityId: '123' } };

        // WHEN
        const wrapper = shallowMount(AuthorityUpdate, { global: mountOptions });

        // THEN
        expect(wrapper.find('[data-cy="entityCreateSaveButton"]').attributes('disabled')).toBeDefined();

        // WHEN
        resolve(authoritySample);
        await flushPromises();

        // THEN
        expect(wrapper.vm.isLoading).toBe(false);
      });

      it('Should call update service on save for existing entity', async () => {
        // GIVEN
        // The primary key is given by the user: the route tells an existing entity.
        authorityServiceStub.find.mockResolvedValue(authoritySample);
        route = {
          params: {
            authorityId: `${authoritySample.name}`,
          },
        };
        const wrapper = shallowMount(AuthorityUpdate, { global: mountOptions });
        comp = wrapper.vm;
        comp.authority = authoritySample;
        // The save is what is tested: the form is taken as valid, whatever the sample.
        vi.spyOn(comp.v$, '$invalid', 'get').mockReturnValue(false);
        authorityServiceStub.update.mockResolvedValue(authoritySample);

        // WHEN
        comp.save();
        await flushPromises();

        // THEN
        expect(authorityServiceStub.update).toHaveBeenCalledWith(authoritySample);
        expect(comp.isSaving).toEqual(false);
      });

      it('Should mark the fields of an invalid form instead of saving it', async () => {
        // GIVEN
        const wrapper = shallowMount(AuthorityUpdate, { global: mountOptions });
        comp = wrapper.vm;
        vi.spyOn(comp.v$, '$invalid', 'get').mockReturnValue(true);
        const touch = vi.spyOn(comp.v$, '$touch');

        // WHEN
        await comp.save();

        // THEN
        expect(touch).toHaveBeenCalled();
        expect(authorityServiceStub.create).not.toHaveBeenCalled();
        expect(authorityServiceStub.update).not.toHaveBeenCalled();
      });

      it('Should show under each field the message of the server that refused it', async () => {
        // GIVEN
        const properties = ['name'];
        vi.spyOn(alertService, 'showHttpError').mockImplementation(() => {});
        vi.spyOn(alertService, 'getFieldErrorMessage').mockImplementation(({ field }) => `${field} is refused`);
        const refused = {
          response: {
            status: 400,
            data: {
              type: CONSTRAINT_VIOLATION_TYPE,
              fieldErrors: properties.map(field => ({ objectName: 'authority', field, message: 'is refused' })),
            },
          },
        };
        authorityServiceStub.create.mockRejectedValue(refused);
        authorityServiceStub.update.mockRejectedValue(refused);
        const wrapper = shallowMount(AuthorityUpdate, { global: mountOptions });
        comp = wrapper.vm;
        comp.authority = { ...authoritySample };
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
            data: { type: CONSTRAINT_VIOLATION_TYPE, fieldErrors: [{ objectName: 'authority', field: 'name', message: 'is refused' }] },
          },
        };
        authorityServiceStub.create.mockRejectedValueOnce(refused).mockResolvedValue(authoritySample);
        authorityServiceStub.update.mockRejectedValueOnce(refused).mockResolvedValue(authoritySample);
        const wrapper = shallowMount(AuthorityUpdate, { global: mountOptions });
        comp = wrapper.vm;
        comp.authority = { ...authoritySample };
        await comp.save();
        await flushPromises();
        // The message of the server stays until the next save.
        expect(comp.v$.name.$invalid).toBe(true);

        // WHEN
        await comp.save();
        await flushPromises();

        // THEN
        expect(authorityServiceStub.create.mock.calls.length + authorityServiceStub.update.mock.calls.length).toBe(2);
        expect(routerGoMock).toHaveBeenCalledWith(-1);
      });

      it('Should call create service on save for new entity', async () => {
        // GIVEN
        const entity = {};
        authorityServiceStub.create.mockResolvedValue(entity);
        const wrapper = shallowMount(AuthorityUpdate, { global: mountOptions });
        comp = wrapper.vm;
        comp.authority = entity;
        // The save is what is tested: the form is taken as valid, whatever the sample.
        vi.spyOn(comp.v$, '$invalid', 'get').mockReturnValue(false);

        // WHEN
        comp.save();
        await flushPromises();

        // THEN
        expect(authorityServiceStub.create).toHaveBeenCalledWith(entity);
        expect(comp.isSaving).toEqual(false);
      });
    });

    describe('Before route enter', () => {
      it('Should retrieve data', async () => {
        // GIVEN
        authorityServiceStub.find.mockResolvedValue(authoritySample);
        authorityServiceStub.retrieve.mockResolvedValue([authoritySample]);

        // WHEN
        route = {
          params: {
            authorityId: `${authoritySample.name}`,
          },
        };
        const wrapper = shallowMount(AuthorityUpdate, { global: mountOptions });
        comp = wrapper.vm;
        await comp.$nextTick();

        // THEN
        expect(comp.authority).toMatchObject(authoritySample);
      });

      it('Should load an entity without values', async () => {
        // GIVEN
        // The server gives null for a collection without values.
        const entityWithoutValues = {
          name: '572a7ecc-bf76-43f4-8026-46b42fba586d',
        };
        authorityServiceStub.find.mockResolvedValue(entityWithoutValues);

        // WHEN
        route = {
          params: {
            authorityId: `${authoritySample.name}`,
          },
        };
        const wrapper = shallowMount(AuthorityUpdate, { global: mountOptions });
        comp = wrapper.vm;
        await flushPromises();

        // THEN
        expect(comp.authority).toEqual(entityWithoutValues);
      });
    });

    describe('Previous state', () => {
      it('Should go previous state', async () => {
        authorityServiceStub.find.mockResolvedValue(authoritySample);
        const wrapper = shallowMount(AuthorityUpdate, { global: mountOptions });
        comp = wrapper.vm;
        await comp.$nextTick();

        comp.previousState();
        await comp.$nextTick();

        expect(routerGoMock).toHaveBeenCalledWith(-1);
      });
    });

    describe('Form', () => {
      it('Should show the errors of invalid values', async () => {
        // GIVEN
        const wrapper = shallowMount(AuthorityUpdate, { global: mountOptions });
        comp = wrapper.vm;

        // WHEN
        Object.assign(comp.authority, {
          name: 'x'.repeat(51),
        });
        comp.v$.$touch();
        await comp.$nextTick();

        // THEN
        expect(comp.v$.name.$invalid).toBe(true);
        expect(wrapper.findAll('.text-danger').length).toBeGreaterThanOrEqual(1);
      });

      it('Should edit and save the entity from the form', async () => {
        // GIVEN
        // A copy: the inputs change the entity, the sample of the other tests stays as it is.
        authorityServiceStub.find.mockResolvedValue({ ...authoritySample });
        authorityServiceStub.update.mockResolvedValue(authoritySample);
        route = {
          params: {
            authorityId: `${authoritySample.name}`,
          },
        };
        const wrapper = shallowMount(AuthorityUpdate, { global: mountOptions });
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
        expect(authorityServiceStub.update).toHaveBeenCalled();
        expect(routerGoMock).toHaveBeenCalledWith(-1);
      });
    });

    describe('Route changes', () => {
      it('Should load again when the id of the route changes', async () => {
        // GIVEN
        authorityServiceStub.find.mockResolvedValue(authoritySample);
        route = reactive({ params: { authorityId: '123' } });
        const wrapper = shallowMount(AuthorityUpdate, { global: mountOptions });
        await flushPromises();

        // WHEN
        route.params = { authorityId: '456' };
        await flushPromises();

        // THEN
        expect(authorityServiceStub.find.mock.calls.map(([id]) => id)).toEqual(['123', '456']);
        expect(authorityServiceStub.find.mock.calls[0][1].signal.aborted).toBe(true);

        // WHEN
        route.params = {};
        await flushPromises();

        // THEN
        expect(wrapper.vm.authority.name).toBeUndefined();
      });

      it('Should leave the fields untouched when the id of the route changes', async () => {
        // GIVEN
        authorityServiceStub.find.mockResolvedValue(authoritySample);
        route = reactive({ params: { authorityId: '123' } });
        const wrapper = shallowMount(AuthorityUpdate, { global: mountOptions });
        await flushPromises();
        wrapper.vm.v$.$touch();
        expect(wrapper.vm.v$.$anyDirty).toBe(true);

        // WHEN
        route.params = { authorityId: '456' };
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
            data: { type: CONSTRAINT_VIOLATION_TYPE, fieldErrors: [{ objectName: 'authority', field: 'name', message: 'is refused' }] },
          },
        };
        authorityServiceStub.find.mockResolvedValue(authoritySample);
        authorityServiceStub.create.mockRejectedValue(refused);
        authorityServiceStub.update.mockRejectedValue(refused);
        route = reactive({ params: { authorityId: '123' } });
        const wrapper = shallowMount(AuthorityUpdate, { global: mountOptions });
        await flushPromises();
        await wrapper.vm.save();
        await flushPromises();
        expect(wrapper.vm.v$.name.$externalResults).not.toEqual([]);

        // WHEN
        route.params = { authorityId: '456' };
        await flushPromises();

        // THEN
        expect(wrapper.vm.v$.name.$externalResults).toEqual([]);
      });

      it('Should not show the error of an aborted load', async () => {
        // GIVEN
        authorityServiceStub.find.mockRejectedValue(new CanceledError());
        const showHttpError = vi.spyOn(alertService, 'showHttpError').mockImplementation(() => {});
        route = { params: { authorityId: '123' } };

        // WHEN
        shallowMount(AuthorityUpdate, { global: mountOptions });
        await flushPromises();

        // THEN
        expect(showHttpError).not.toHaveBeenCalled();
      });
    });

    describe('Errors and defaults', () => {
      it('Should leave for the page not found when the entity to update does not exist', async () => {
        // GIVEN
        authorityServiceStub.find.mockRejectedValue({ response: { status: 404 } });
        const showHttpError = vi.spyOn(alertService, 'showHttpError').mockImplementation(() => {});
        route = { params: { authorityId: `${authoritySample.name}` } };

        // WHEN
        shallowMount(AuthorityUpdate, { global: mountOptions });
        await flushPromises();

        // THEN
        expect(routerReplaceMock).toHaveBeenCalledWith({ name: 'NotFound' });
        expect(showHttpError).not.toHaveBeenCalledWith({ status: 404 });
      });

      it('Should show the error of a failed load', async () => {
        // GIVEN
        authorityServiceStub.find.mockRejectedValue({ response: { status: 500 } });
        const showHttpError = vi.spyOn(alertService, 'showHttpError').mockImplementation(() => {});
        route = {
          params: {
            authorityId: `${authoritySample.name}`,
          },
        };

        // WHEN
        shallowMount(AuthorityUpdate, { global: mountOptions });
        await flushPromises();

        // THEN
        expect(showHttpError).toHaveBeenCalledWith({ status: 500 });
      });

      it('Should show the error of a failed save', async () => {
        // GIVEN
        authorityServiceStub.update.mockRejectedValue({ response: { status: 500 } });
        authorityServiceStub.create.mockRejectedValue({ response: { status: 500 } });
        const showHttpError = vi.spyOn(alertService, 'showHttpError').mockImplementation(() => {});
        const wrapper = shallowMount(AuthorityUpdate, { global: mountOptions });
        comp = wrapper.vm;

        // WHEN
        comp.authority = authoritySample;
        // The save is what is tested: the form is taken as valid, whatever the sample.
        vi.spyOn(comp.v$, '$invalid', 'get').mockReturnValue(false);
        comp.save();
        await flushPromises();
        comp.authority = {};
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
        const wrapper = shallowMount(AuthorityUpdate, { global: { ...mountOptions, provide: {}, plugins: [createBootstrap()] } });
        await flushPromises();

        // THEN
        expect(wrapper.vm.authorityService()).toBeInstanceOf(AuthorityService);
        expect(wrapper.vm.alertService).toBeInstanceOf(AlertService);
        get.mockRestore();
      });
    });
  });
});
