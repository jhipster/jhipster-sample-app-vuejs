import { type Mock, beforeEach, describe, expect, it, vi } from 'vitest';

import { type MountingOptions, flushPromises, shallowMount } from '@vue/test-utils';
import axios from 'axios';
import { createBootstrap } from 'bootstrap-vue-next';

import AlertService, { alertServiceKey } from '@/shared/alert/alert.service';
import { bButtonStub, bModalStub, routerLinkStub, triggerAll } from '@/testing/stubs';

import { type IBankAccountMySuffix } from './bank-account-my-suffix.model';
import { bankAccountServiceKey } from './bank-account-my-suffix.service';
import BankAccountMySuffix from './bank-account-my-suffix.vue';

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

type BankAccountMySuffixComponentType = InstanceType<typeof BankAccountMySuffix>;

describe('Component Tests', () => {
  let alertService: AlertService;

  describe('BankAccountMySuffix Management Component', () => {
    let bankAccountServiceStub: Record<string, Mock>;
    let mountOptions: NonNullable<MountingOptions<BankAccountMySuffixComponentType>['global']>;

    beforeEach(async () => {
      bankAccountServiceStub = {
        retrieve: vi.fn(),
        delete: vi.fn(),
      };
      bankAccountServiceStub.retrieve.mockResolvedValue({ headers: {} });

      alertService = new AlertService({
        i18n: { t: vi.fn() },
        toast: {
          create: vi.fn(),
        },
      });

      mountOptions = {
        stubs: {
          bModal: bModalStub,
          'font-awesome-icon': true,
          'b-button': bButtonStub,
          'router-link': routerLinkStub,
        },
        provide: {
          [alertServiceKey as symbol]: alertService,
          [bankAccountServiceKey as symbol]: () => bankAccountServiceStub,
        },
      };
    });

    describe('Mount', () => {
      it('Should call load all on init', async () => {
        // GIVEN
        bankAccountServiceStub.retrieve.mockResolvedValue({ headers: {}, data: [bankAccountSampleWithRelationships] });

        // WHEN
        const wrapper = shallowMount(BankAccountMySuffix, { global: mountOptions });
        const comp = wrapper.vm;
        await flushPromises();

        // THEN
        expect(bankAccountServiceStub.retrieve).toHaveBeenCalledOnce();
        expect(comp.bankAccounts[0]).toEqual(expect.objectContaining({ id: 22720 }));
      });

      it('Should list an entity without files', async () => {
        // GIVEN
        bankAccountServiceStub.retrieve.mockResolvedValue({ headers: {}, data: [{ id: 22720 }] });

        // WHEN
        const wrapper = shallowMount(BankAccountMySuffix, { global: mountOptions });
        await flushPromises();

        // THEN
        expect(wrapper.findAll('[data-cy="entityTable"]')).toHaveLength(1);
      });
    });
    describe('Handles', () => {
      let comp: BankAccountMySuffixComponentType;

      beforeEach(async () => {
        const wrapper = shallowMount(BankAccountMySuffix, { global: mountOptions });
        comp = wrapper.vm;
        await comp.$nextTick();
        bankAccountServiceStub.retrieve.mockReset();
        bankAccountServiceStub.retrieve.mockResolvedValue({ headers: {}, data: [] });
      });

      it('Should call delete service on confirmDelete', async () => {
        // GIVEN
        bankAccountServiceStub.delete.mockResolvedValue({});

        // WHEN
        comp.prepareRemove({ id: 22720 });

        comp.removeBankAccountMySuffix();
        await comp.$nextTick(); // clear components

        // THEN
        expect(bankAccountServiceStub.delete).toHaveBeenCalled();

        // THEN
        await comp.$nextTick(); // handle component clear watch
        expect(bankAccountServiceStub.retrieve).toHaveBeenCalledTimes(1);
      });
    });

    describe('Actions', () => {
      it('Should handle the actions of the list', async () => {
        // GIVEN
        bankAccountServiceStub.retrieve.mockResolvedValue({ headers: {}, data: [bankAccountSample] });
        bankAccountServiceStub.delete.mockResolvedValue({});
        vi.stubGlobal('atob', () => '');
        vi.spyOn(globalThis, 'open').mockReturnValue(null);
        const wrapper = shallowMount(BankAccountMySuffix, { global: mountOptions });
        await flushPromises();

        // WHEN
        await triggerAll(wrapper, 'button, th, a', 'click');
        await flushPromises();

        // THEN
        expect(bankAccountServiceStub.retrieve.mock.calls.length).toBeGreaterThan(1);
        // The last entity of the list is deleted.
        expect(bankAccountServiceStub.delete).toHaveBeenCalledWith(22720);
      });
    });

    describe('Errors and defaults', () => {
      it('Should show the error of a failed load', async () => {
        // GIVEN
        bankAccountServiceStub.retrieve.mockRejectedValue({ response: { status: 500 } });
        const showHttpError = vi.spyOn(alertService, 'showHttpError').mockImplementation(() => {});

        // WHEN
        shallowMount(BankAccountMySuffix, { global: mountOptions });
        await flushPromises();

        // THEN
        expect(showHttpError).toHaveBeenCalledWith({ status: 500 });
      });

      it('Should use the default service', async () => {
        // GIVEN
        const get = vi.spyOn(axios, 'get').mockResolvedValue({ headers: {}, data: [] });

        // WHEN
        const wrapper = shallowMount(BankAccountMySuffix, {
          global: { ...mountOptions, provide: {}, plugins: [...(mountOptions?.plugins ?? []), createBootstrap()] },
        });
        await flushPromises();

        // THEN
        expect(wrapper.vm.bankAccounts).toEqual([]);
        expect(get).toHaveBeenCalled();
        get.mockRestore();
      });
    });
  });
});
