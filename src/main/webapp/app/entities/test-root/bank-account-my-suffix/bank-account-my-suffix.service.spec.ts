import { beforeEach, describe, expect, it, vi } from 'vitest';

import axios from 'axios';

import { type IBankAccountMySuffix } from './bank-account-my-suffix.model';
import BankAccountMySuffixService from './bank-account-my-suffix.service';

const sampleWithRequiredData: IBankAccountMySuffix = {
  id: 17167,
  name: 'um via',
  balance: 2293.59,
};

const sampleWithPartialData: IBankAccountMySuffix = {
  id: 31768,
  name: 'generously',
  lastOperationDuration: 31168.35,
  meanOperationDuration: 31238.56,
  balance: 23808.23,
  lastOperationDate: '2015-08-04T18:51',
  attachment: '../fake-data/blob/hipster.png',
  attachmentContentType: 'unknown',
};

const sampleWithFullData: IBankAccountMySuffix = {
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
};

const error = {
  response: {
    status: null,
    data: {
      type: null,
    },
  },
};

const axiosStub = {
  get: vi.spyOn(axios, 'get'),
  post: vi.spyOn(axios, 'post'),
  put: vi.spyOn(axios, 'put'),
  patch: vi.spyOn(axios, 'patch'),
  delete: vi.spyOn(axios, 'delete'),
};

describe('Service Tests', () => {
  describe('BankAccountMySuffix Service', () => {
    let service: BankAccountMySuffixService;

    beforeEach(() => {
      service = new BankAccountMySuffixService();
    });

    describe('Service methods', () => {
      it('should find an element', async () => {
        const returnedFromService = { ...sampleWithFullData };
        axiosStub.get.mockResolvedValue({ data: returnedFromService });

        const res = await service.find(22720);

        expect(res).toEqual(returnedFromService);
      });

      it('should pass the signal of the request', async () => {
        const { signal } = new AbortController();
        axiosStub.get.mockResolvedValue({ data: {} });

        await service.find(22720, { signal });
        expect(axiosStub.get).toHaveBeenLastCalledWith(expect.any(String), { signal });
        await service.retrieve({ signal });
        expect(axiosStub.get).toHaveBeenLastCalledWith(expect.any(String), { signal });
      });

      it('should not find an element', async () => {
        axiosStub.get.mockRejectedValue(error);
        await expect(service.find(22720)).rejects.toMatchObject(error);
      });

      it('should create a BankAccountMySuffix', async () => {
        const returnedFromService = { ...sampleWithFullData };
        axiosStub.post.mockResolvedValue({ data: returnedFromService });

        const res = await service.create({ ...sampleWithRequiredData });

        expect(res).toEqual(returnedFromService);
      });

      it('should not create a BankAccountMySuffix', async () => {
        axiosStub.post.mockRejectedValue(error);

        await expect(service.create({})).rejects.toMatchObject(error);
      });

      it('should update a BankAccountMySuffix', async () => {
        const returnedFromService = { ...sampleWithRequiredData };
        axiosStub.put.mockResolvedValue({ data: returnedFromService });

        const res = await service.update({ ...sampleWithRequiredData });

        expect(res).toEqual(returnedFromService);
      });

      it('should not update a BankAccountMySuffix', async () => {
        axiosStub.put.mockRejectedValue(error);

        await expect(service.update({})).rejects.toMatchObject(error);
      });

      it('should partial update a BankAccountMySuffix', async () => {
        const patchObject = { ...sampleWithPartialData };
        const returnedFromService = { ...sampleWithFullData, ...patchObject };
        axiosStub.patch.mockResolvedValue({ data: returnedFromService });

        const res = await service.partialUpdate(patchObject);

        expect(res).toEqual(returnedFromService);
      });

      it('should not partial update a BankAccountMySuffix', async () => {
        axiosStub.patch.mockRejectedValue(error);

        await expect(service.partialUpdate({})).rejects.toMatchObject(error);
      });

      it('should return a list of BankAccountMySuffix', async () => {
        const returnedFromService = [sampleWithRequiredData, sampleWithPartialData, sampleWithFullData];
        axiosStub.get.mockResolvedValue({ data: returnedFromService });

        const res = await service.retrieve();

        expect(res.data).toEqual(returnedFromService);
      });

      it('should not return a list of BankAccountMySuffix', async () => {
        axiosStub.get.mockRejectedValue(error);

        await expect(service.retrieve()).rejects.toMatchObject(error);
      });

      it('should delete a BankAccountMySuffix', async () => {
        axiosStub.delete.mockResolvedValue({ ok: true });

        const res = await service.delete(22720);

        expect(res).toEqual({ ok: true });
      });

      it('should not delete a BankAccountMySuffix', async () => {
        axiosStub.delete.mockRejectedValue(error);

        await expect(service.delete(22720)).rejects.toMatchObject(error);
      });
    });
  });
});
