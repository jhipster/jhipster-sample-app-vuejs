import { beforeEach, describe, expect, it, vi } from 'vitest';

import axios from 'axios';

import { type ILabel } from './label.model';
import LabelService from './label.service';

const sampleWithRequiredData: ILabel = {
  id: 28258,
  labelName: 'impressive',
};

const sampleWithPartialData: ILabel = {
  id: 5331,
  labelName: 'within helpfully zowie',
};

const sampleWithFullData: ILabel = {
  id: 11722,
  labelName: 'gloomy unless sew',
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
  describe('Label Service', () => {
    let service: LabelService;

    beforeEach(() => {
      service = new LabelService();
    });

    describe('Service methods', () => {
      it('should find an element', async () => {
        const returnedFromService = { ...sampleWithFullData };
        axiosStub.get.mockResolvedValue({ data: returnedFromService });

        const res = await service.find(4199);

        expect(res).toEqual(returnedFromService);
      });

      it('should pass the signal of the request', async () => {
        const { signal } = new AbortController();
        axiosStub.get.mockResolvedValue({ data: {} });

        await service.find(4199, { signal });
        expect(axiosStub.get).toHaveBeenLastCalledWith(expect.any(String), { signal });
        await service.retrieve({ signal });
        expect(axiosStub.get).toHaveBeenLastCalledWith(expect.any(String), { signal });
      });

      it('should not find an element', async () => {
        axiosStub.get.mockRejectedValue(error);
        await expect(service.find(4199)).rejects.toMatchObject(error);
      });

      it('should create a Label', async () => {
        const returnedFromService = { ...sampleWithFullData };
        axiosStub.post.mockResolvedValue({ data: returnedFromService });

        const res = await service.create({ ...sampleWithRequiredData });

        expect(res).toEqual(returnedFromService);
      });

      it('should not create a Label', async () => {
        axiosStub.post.mockRejectedValue(error);

        await expect(service.create({})).rejects.toMatchObject(error);
      });

      it('should update a Label', async () => {
        const returnedFromService = { ...sampleWithRequiredData };
        axiosStub.put.mockResolvedValue({ data: returnedFromService });

        const res = await service.update({ ...sampleWithRequiredData });

        expect(res).toEqual(returnedFromService);
      });

      it('should not update a Label', async () => {
        axiosStub.put.mockRejectedValue(error);

        await expect(service.update({})).rejects.toMatchObject(error);
      });

      it('should partial update a Label', async () => {
        const patchObject = { ...sampleWithPartialData };
        const returnedFromService = { ...sampleWithFullData, ...patchObject };
        axiosStub.patch.mockResolvedValue({ data: returnedFromService });

        const res = await service.partialUpdate(patchObject);

        expect(res).toEqual(returnedFromService);
      });

      it('should not partial update a Label', async () => {
        axiosStub.patch.mockRejectedValue(error);

        await expect(service.partialUpdate({})).rejects.toMatchObject(error);
      });

      it('should return a list of Label', async () => {
        const returnedFromService = [sampleWithRequiredData, sampleWithPartialData, sampleWithFullData];
        axiosStub.get.mockResolvedValue({ data: returnedFromService });

        const res = await service.retrieve({ sort: {}, page: 0, size: 10 });

        expect(res.data).toEqual(returnedFromService);
      });

      it('should not return a list of Label', async () => {
        axiosStub.get.mockRejectedValue(error);

        await expect(service.retrieve()).rejects.toMatchObject(error);
      });

      it('should delete a Label', async () => {
        axiosStub.delete.mockResolvedValue({ ok: true });

        const res = await service.delete(4199);

        expect(res).toEqual({ ok: true });
      });

      it('should not delete a Label', async () => {
        axiosStub.delete.mockRejectedValue(error);

        await expect(service.delete(4199)).rejects.toMatchObject(error);
      });
    });
  });
});
