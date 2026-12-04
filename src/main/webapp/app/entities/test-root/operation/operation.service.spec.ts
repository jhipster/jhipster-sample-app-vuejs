import { beforeEach, describe, expect, it, vi } from 'vitest';

import axios from 'axios';

import { type IOperation } from './operation.model';
import OperationService from './operation.service';

const sampleWithRequiredData: IOperation = {
  id: 6430,
  date: '2015-08-04T16:53',
  amount: 11212.28,
};

const sampleWithPartialData: IOperation = {
  id: 1069,
  date: '2015-08-05T05:24',
  description: 'yieldingly than quinoa',
  amount: 2488.45,
};

const sampleWithFullData: IOperation = {
  id: 13289,
  date: '2015-08-05T04:43',
  description: 'yowza',
  amount: 13675.92,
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
  describe('Operation Service', () => {
    let service: OperationService;

    beforeEach(() => {
      service = new OperationService();
    });

    describe('Service methods', () => {
      it('should find an element', async () => {
        const returnedFromService = { ...sampleWithFullData };
        axiosStub.get.mockResolvedValue({ data: returnedFromService });

        const res = await service.find(13822);

        expect(res).toEqual(returnedFromService);
      });

      it('should pass the signal of the request', async () => {
        const { signal } = new AbortController();
        axiosStub.get.mockResolvedValue({ data: {} });

        await service.find(13822, { signal });
        expect(axiosStub.get).toHaveBeenLastCalledWith(expect.any(String), { signal });
        await service.retrieve({ signal });
        expect(axiosStub.get).toHaveBeenLastCalledWith(expect.any(String), { signal });
      });

      it('should not find an element', async () => {
        axiosStub.get.mockRejectedValue(error);
        await expect(service.find(13822)).rejects.toMatchObject(error);
      });

      it('should create a Operation', async () => {
        const returnedFromService = { ...sampleWithFullData };
        axiosStub.post.mockResolvedValue({ data: returnedFromService });

        const res = await service.create({ ...sampleWithRequiredData });

        expect(res).toEqual(returnedFromService);
      });

      it('should not create a Operation', async () => {
        axiosStub.post.mockRejectedValue(error);

        await expect(service.create({})).rejects.toMatchObject(error);
      });

      it('should update a Operation', async () => {
        const returnedFromService = { ...sampleWithRequiredData };
        axiosStub.put.mockResolvedValue({ data: returnedFromService });

        const res = await service.update({ ...sampleWithRequiredData });

        expect(res).toEqual(returnedFromService);
      });

      it('should not update a Operation', async () => {
        axiosStub.put.mockRejectedValue(error);

        await expect(service.update({})).rejects.toMatchObject(error);
      });

      it('should partial update a Operation', async () => {
        const patchObject = { ...sampleWithPartialData };
        const returnedFromService = { ...sampleWithFullData, ...patchObject };
        axiosStub.patch.mockResolvedValue({ data: returnedFromService });

        const res = await service.partialUpdate(patchObject);

        expect(res).toEqual(returnedFromService);
      });

      it('should not partial update a Operation', async () => {
        axiosStub.patch.mockRejectedValue(error);

        await expect(service.partialUpdate({})).rejects.toMatchObject(error);
      });

      it('should return a list of Operation', async () => {
        const returnedFromService = [sampleWithRequiredData, sampleWithPartialData, sampleWithFullData];
        axiosStub.get.mockResolvedValue({ data: returnedFromService });

        const res = await service.retrieve({ sort: {}, page: 0, size: 10 });

        expect(res.data).toEqual(returnedFromService);
      });

      it('should not return a list of Operation', async () => {
        axiosStub.get.mockRejectedValue(error);

        await expect(service.retrieve()).rejects.toMatchObject(error);
      });

      it('should delete a Operation', async () => {
        axiosStub.delete.mockResolvedValue({ ok: true });

        const res = await service.delete(13822);

        expect(res).toEqual({ ok: true });
      });

      it('should not delete a Operation', async () => {
        axiosStub.delete.mockRejectedValue(error);

        await expect(service.delete(13822)).rejects.toMatchObject(error);
      });
    });
  });
});
