import { beforeEach, describe, expect, it, vi } from 'vitest';

import axios from 'axios';

import { type IAuthority } from './authority.model';
import AuthorityService from './authority.service';

const sampleWithRequiredData: IAuthority = {
  name: '403e92cf-81b1-401a-9d29-24f9a5b9a4f7',
};

const sampleWithPartialData: IAuthority = {
  name: '7bd55631-a2c5-45ca-8628-9d2760e719a6',
};

const sampleWithFullData: IAuthority = {
  name: '13e08196-c7f7-4f05-9df5-047fea2afaa7',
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
  describe('Authority Service', () => {
    let service: AuthorityService;

    beforeEach(() => {
      service = new AuthorityService();
    });

    describe('Service methods', () => {
      it('should find an element', async () => {
        const returnedFromService = { ...sampleWithFullData };
        axiosStub.get.mockResolvedValue({ data: returnedFromService });

        const res = await service.find('572a7ecc-bf76-43f4-8026-46b42fba586d');

        expect(res).toEqual(returnedFromService);
      });

      it('should pass the signal of the request', async () => {
        const { signal } = new AbortController();
        axiosStub.get.mockResolvedValue({ data: {} });

        await service.find('572a7ecc-bf76-43f4-8026-46b42fba586d', { signal });
        expect(axiosStub.get).toHaveBeenLastCalledWith(expect.any(String), { signal });
        await service.retrieve({ signal });
        expect(axiosStub.get).toHaveBeenLastCalledWith(expect.any(String), { signal });
      });

      it('should encode the id in the url of the api', async () => {
        // An id with characters a url reserves.
        const id = 'a/b?c#d';
        axiosStub.get.mockResolvedValue({ data: {} });
        axiosStub.put.mockResolvedValue({ data: {} });
        axiosStub.patch.mockResolvedValue({ data: {} });
        axiosStub.delete.mockResolvedValue({});

        await service.find(id);
        await service.update({ name: id });
        await service.partialUpdate({ name: id });
        await service.delete(id);

        for (const request of [axiosStub.get, axiosStub.put, axiosStub.patch, axiosStub.delete]) {
          expect(request.mock.calls.at(-1)![0]).toMatch(/\/a%2Fb%3Fc%23d$/);
        }
      });

      it('should not find an element', async () => {
        axiosStub.get.mockRejectedValue(error);
        await expect(service.find('572a7ecc-bf76-43f4-8026-46b42fba586d')).rejects.toMatchObject(error);
      });

      it('should create a Authority', async () => {
        const returnedFromService = { ...sampleWithFullData };
        axiosStub.post.mockResolvedValue({ data: returnedFromService });

        const res = await service.create({ ...sampleWithRequiredData });

        expect(res).toEqual(returnedFromService);
      });

      it('should not create a Authority', async () => {
        axiosStub.post.mockRejectedValue(error);

        await expect(service.create({})).rejects.toMatchObject(error);
      });

      it('should update a Authority', async () => {
        const returnedFromService = { ...sampleWithRequiredData };
        axiosStub.put.mockResolvedValue({ data: returnedFromService });

        const res = await service.update({ ...sampleWithRequiredData });

        expect(res).toEqual(returnedFromService);
      });

      it('should not update a Authority', async () => {
        axiosStub.put.mockRejectedValue(error);

        await expect(service.update({})).rejects.toMatchObject(error);
      });

      it('should partial update a Authority', async () => {
        const patchObject = { ...sampleWithPartialData };
        const returnedFromService = { ...sampleWithFullData, ...patchObject };
        axiosStub.patch.mockResolvedValue({ data: returnedFromService });

        const res = await service.partialUpdate(patchObject);

        expect(res).toEqual(returnedFromService);
      });

      it('should not partial update a Authority', async () => {
        axiosStub.patch.mockRejectedValue(error);

        await expect(service.partialUpdate({})).rejects.toMatchObject(error);
      });

      it('should return a list of Authority', async () => {
        const returnedFromService = [sampleWithRequiredData, sampleWithPartialData, sampleWithFullData];
        axiosStub.get.mockResolvedValue({ data: returnedFromService });

        const res = await service.retrieve();

        expect(res.data).toEqual(returnedFromService);
      });

      it('should not return a list of Authority', async () => {
        axiosStub.get.mockRejectedValue(error);

        await expect(service.retrieve()).rejects.toMatchObject(error);
      });

      it('should delete a Authority', async () => {
        axiosStub.delete.mockResolvedValue({ ok: true });

        const res = await service.delete('572a7ecc-bf76-43f4-8026-46b42fba586d');

        expect(res).toEqual({ ok: true });
      });

      it('should not delete a Authority', async () => {
        axiosStub.delete.mockRejectedValue(error);

        await expect(service.delete('572a7ecc-bf76-43f4-8026-46b42fba586d')).rejects.toMatchObject(error);
      });
    });
  });
});
