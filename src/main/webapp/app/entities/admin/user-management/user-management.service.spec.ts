import { beforeEach, describe, expect, it, vi } from 'vitest';

import axios from 'axios';

import { type IUserManagement } from './user-management.model';
import UserManagementService from './user-management.service';

const sampleWithRequiredData: IUserManagement = {
  login: 'Randall.Sauer',
  email: 'Lucienne5@hotmail.com',
};

const sampleWithPartialData: IUserManagement = {
  id: 18824,
  login: 'Sasha.McCullough4',
  firstName: 'Parker',
  lastName: 'Dietrich',
  email: 'Janessa44@hotmail.com',
  activated: false,
  langKey: 'en',
  lastModifiedBy: 'schematise hm',
  lastModifiedDate: '2019-12-21T12:26',
};

const sampleWithFullData: IUserManagement = {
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
  describe('UserManagement Service', () => {
    let service: UserManagementService;

    beforeEach(() => {
      service = new UserManagementService();
    });

    describe('Service methods', () => {
      it('should find an element', async () => {
        const returnedFromService = { ...sampleWithFullData };
        axiosStub.get.mockResolvedValue({ data: returnedFromService });

        const res = await service.find('Ozella.Kertzmann');

        expect(res).toEqual(returnedFromService);
      });

      it('should pass the signal of the request', async () => {
        const { signal } = new AbortController();
        axiosStub.get.mockResolvedValue({ data: {} });

        await service.find('Ozella.Kertzmann', { signal });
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
        await service.update({ login: id });
        await service.partialUpdate({ login: id });
        await service.delete(id);

        for (const request of [axiosStub.get, axiosStub.put, axiosStub.patch, axiosStub.delete]) {
          expect(request.mock.calls.at(-1)![0]).toMatch(/\/a%2Fb%3Fc%23d$/);
        }
      });

      it('should not find an element', async () => {
        axiosStub.get.mockRejectedValue(error);
        await expect(service.find('Ozella.Kertzmann')).rejects.toMatchObject(error);
      });

      it('should create a UserManagement', async () => {
        const returnedFromService = { ...sampleWithFullData };
        axiosStub.post.mockResolvedValue({ data: returnedFromService });

        const res = await service.create({ ...sampleWithRequiredData });

        expect(res).toEqual(returnedFromService);
      });

      it('should not create a UserManagement', async () => {
        axiosStub.post.mockRejectedValue(error);

        await expect(service.create({})).rejects.toMatchObject(error);
      });

      it('should update a UserManagement', async () => {
        const returnedFromService = { ...sampleWithRequiredData };
        axiosStub.put.mockResolvedValue({ data: returnedFromService });

        const res = await service.update({ ...sampleWithRequiredData });

        expect(res).toEqual(returnedFromService);
      });

      it('should not update a UserManagement', async () => {
        axiosStub.put.mockRejectedValue(error);

        await expect(service.update({})).rejects.toMatchObject(error);
      });

      it('should partial update a UserManagement', async () => {
        const patchObject = { ...sampleWithPartialData };
        const returnedFromService = { ...sampleWithFullData, ...patchObject };
        axiosStub.patch.mockResolvedValue({ data: returnedFromService });

        const res = await service.partialUpdate(patchObject);

        expect(res).toEqual(returnedFromService);
      });

      it('should not partial update a UserManagement', async () => {
        axiosStub.patch.mockRejectedValue(error);

        await expect(service.partialUpdate({})).rejects.toMatchObject(error);
      });

      it('should return a list of UserManagement', async () => {
        const returnedFromService = [sampleWithRequiredData, sampleWithPartialData, sampleWithFullData];
        axiosStub.get.mockResolvedValue({ data: returnedFromService });

        const res = await service.retrieve({ sort: {}, page: 0, size: 10 });

        expect(res.data).toEqual(returnedFromService);
      });

      it('should not return a list of UserManagement', async () => {
        axiosStub.get.mockRejectedValue(error);

        await expect(service.retrieve()).rejects.toMatchObject(error);
      });

      it('should delete a UserManagement', async () => {
        axiosStub.delete.mockResolvedValue({ ok: true });

        const res = await service.delete('Ozella.Kertzmann');

        expect(res).toEqual({ ok: true });
      });

      it('should not delete a UserManagement', async () => {
        axiosStub.delete.mockRejectedValue(error);

        await expect(service.delete('Ozella.Kertzmann')).rejects.toMatchObject(error);
      });
    });
  });
});
