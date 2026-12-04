import { type Mock, afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { reactive } from 'vue';
import { type RouteLocation } from 'vue-router';

import { type MountingOptions, flushPromises, shallowMount } from '@vue/test-utils';
import axios, { CanceledError } from 'axios';
import { createBootstrap } from 'bootstrap-vue-next';

import AlertService, { alertServiceKey } from '@/shared/alert/alert.service';
import { bButtonStub, bModalStub, routerLinkStub, triggerAll } from '@/testing/stubs';

import BankAccountMySuffixDetails from './bank-account-my-suffix-details.vue';
import { type IBankAccountMySuffix } from './bank-account-my-suffix.model';
import { bankAccountServiceKey } from './bank-account-my-suffix.service';

type BankAccountMySuffixDetailsComponentType = InstanceType<typeof BankAccountMySuffixDetails>;

let route: Partial<RouteLocation>;
const routerGoMock = vi.fn();
const routerReplaceMock = vi.fn();
const routerPushMock = vi.fn();

vi.mock('vue-router', () => ({
  useRoute: () => route,
  useRouter: () => ({ go: routerGoMock, push: routerPushMock, replace: routerReplaceMock }),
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
const operationOption = { id: 13822 };
const bankAccountSampleWithRelationships = {
  ...bankAccountSample,
  user: userOption,
  operations: [operationOption, { id: 5986 }],
};

describe('Component Tests', () => {
  let alertService: AlertService;

  afterEach(() => {
    vi.resetAllMocks();
  });

  describe('BankAccountMySuffix Management Detail Component', () => {
    let bankAccountServiceStub: Record<string, Mock>;
    let mountOptions: NonNullable<MountingOptions<BankAccountMySuffixDetailsComponentType>['global']>;

    beforeEach(() => {
      route = {};
      bankAccountServiceStub = {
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
          [bankAccountServiceKey as symbol]: () => bankAccountServiceStub,
        },
      };
    });

    describe('Navigate to details', () => {
      it('Should call load all on init', async () => {
        // GIVEN
        bankAccountServiceStub.find.mockResolvedValue(bankAccountSampleWithRelationships);
        route = {
          params: {
            bankAccountId: `${22720}`,
          },
        };
        const wrapper = shallowMount(BankAccountMySuffixDetails, { global: mountOptions });
        const comp = wrapper.vm;
        // WHEN
        await flushPromises();

        // THEN
        expect(comp.bankAccount).toMatchObject(bankAccountSampleWithRelationships);
      });
    });

    describe('Previous state', () => {
      it('Should go previous state', async () => {
        bankAccountServiceStub.find.mockResolvedValue(bankAccountSample);
        const wrapper = shallowMount(BankAccountMySuffixDetails, { global: mountOptions });
        const comp = wrapper.vm;
        await comp.$nextTick();

        comp.previousState();
        await comp.$nextTick();

        expect(routerGoMock).toHaveBeenCalledWith(-1);
      });
    });

    describe('Remove', () => {
      it('Should delete entity and navigate to list', async () => {
        bankAccountServiceStub.find.mockResolvedValue(bankAccountSample);
        route = {
          params: {
            bankAccountId: `${22720}`,
          },
        };
        const wrapper = shallowMount(BankAccountMySuffixDetails, { global: mountOptions });
        const comp = wrapper.vm;
        await comp.$nextTick();
        bankAccountServiceStub.delete.mockResolvedValue({});

        comp.prepareRemove(bankAccountSample);
        comp.removeBankAccountMySuffix();
        await flushPromises();

        expect(bankAccountServiceStub.delete).toHaveBeenCalledWith(22720);
        expect(routerPushMock).toHaveBeenCalledWith({ name: 'BankAccountMySuffix' });
      });
    });

    describe('Actions', () => {
      it('Should handle the actions of the details', async () => {
        // GIVEN
        bankAccountServiceStub.find.mockResolvedValue(bankAccountSample);
        bankAccountServiceStub.delete.mockResolvedValue({});
        vi.stubGlobal('atob', () => '');
        vi.spyOn(globalThis, 'open').mockReturnValue(null);
        route = {
          params: {
            bankAccountId: `${22720}`,
          },
        };
        const wrapper = shallowMount(BankAccountMySuffixDetails, { global: mountOptions });
        await flushPromises();

        // WHEN
        await triggerAll(wrapper, 'button, a', 'click');
        await flushPromises();

        // THEN
        expect(routerGoMock).toHaveBeenCalledWith(-1);
        expect(bankAccountServiceStub.delete).toHaveBeenCalledWith(22720);
      });
    });

    describe('Route changes', () => {
      it('Should load again when the id of the route changes', async () => {
        // GIVEN
        bankAccountServiceStub.find.mockResolvedValue(bankAccountSample);
        route = reactive({ params: { bankAccountId: '123' } });
        shallowMount(BankAccountMySuffixDetails, { global: mountOptions });
        await flushPromises();

        // WHEN
        route.params = { bankAccountId: '456' };
        await flushPromises();

        // THEN
        expect(bankAccountServiceStub.find.mock.calls.map(([id]) => id)).toEqual(['123', '456']);
        expect(bankAccountServiceStub.find.mock.calls[0][1].signal.aborted).toBe(true);
      });

      it('Should not show the error of an aborted load', async () => {
        // GIVEN
        bankAccountServiceStub.find.mockRejectedValue(new CanceledError());
        const showHttpError = vi.spyOn(alertService, 'showHttpError').mockImplementation(() => {});
        route = { params: { bankAccountId: '123' } };

        // WHEN
        shallowMount(BankAccountMySuffixDetails, { global: mountOptions });
        await flushPromises();

        // THEN
        expect(showHttpError).not.toHaveBeenCalled();
      });
    });

    describe('Errors and defaults', () => {
      it('Should leave for the page not found when the entity does not exist', async () => {
        // GIVEN
        bankAccountServiceStub.find.mockRejectedValue({ response: { status: 404 } });
        const showHttpError = vi.spyOn(alertService, 'showHttpError').mockImplementation(() => {});
        route = { params: { bankAccountId: `${22720}` } };

        // WHEN
        shallowMount(BankAccountMySuffixDetails, { global: mountOptions });
        await flushPromises();

        // THEN
        expect(routerReplaceMock).toHaveBeenCalledWith({ name: 'NotFound' });
        expect(showHttpError).not.toHaveBeenCalled();
      });

      it('Should show the error of a failed load', async () => {
        // GIVEN
        bankAccountServiceStub.find.mockRejectedValue({ response: { status: 500 } });
        const showHttpError = vi.spyOn(alertService, 'showHttpError').mockImplementation(() => {});
        route = {
          params: {
            bankAccountId: `${22720}`,
          },
        };

        // WHEN
        shallowMount(BankAccountMySuffixDetails, { global: mountOptions });
        await flushPromises();

        // THEN
        expect(showHttpError).toHaveBeenCalledWith({ status: 500 });
      });

      it('Should show the error of a failed removal', async () => {
        // GIVEN
        bankAccountServiceStub.find.mockResolvedValue(bankAccountSample);
        bankAccountServiceStub.delete.mockRejectedValue({ response: { status: 500 } });
        const showHttpError = vi.spyOn(alertService, 'showHttpError').mockImplementation(() => {});
        const wrapper = shallowMount(BankAccountMySuffixDetails, { global: mountOptions });
        const comp = wrapper.vm;

        // WHEN
        comp.prepareRemove(bankAccountSample);
        await comp.removeBankAccountMySuffix();

        // THEN
        expect(showHttpError).toHaveBeenCalledWith({ status: 500 });
      });

      it('Should use the default service', async () => {
        // GIVEN
        const get = vi.spyOn(axios, 'get').mockResolvedValue({ data: bankAccountSample });
        route = {
          params: {
            bankAccountId: `${22720}`,
          },
        };

        // WHEN
        const wrapper = shallowMount(BankAccountMySuffixDetails, {
          global: { ...mountOptions, provide: {}, plugins: [createBootstrap()] },
        });
        await flushPromises();

        // THEN
        expect(wrapper.vm.bankAccount).toMatchObject(bankAccountSample);
        expect(get).toHaveBeenCalled();
        get.mockRestore();
      });
    });
  });
});
