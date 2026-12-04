<template>
  <div>
    <h2 id="page-heading" data-cy="UserManagementHeading">
      <span id="user-management">{{ t$('userManagement.home.title') }}</span>
      <div class="d-flex justify-content-end">
        <button class="btn btn-info me-2" @click="reload" :disabled="isFetching">
          <font-awesome-icon icon="arrows-rotate" :spin="isFetching"></font-awesome-icon>
          <span>{{ t$('userManagement.home.refreshListLabel') }}</span>
        </button>
        <router-link :to="{ name: 'UserManagementCreate' }" custom v-slot="{ navigate }">
          <button @click="navigate" id="jh-create-entity" data-cy="entityCreateButton" class="btn btn-primary">
            <font-awesome-icon icon="plus"></font-awesome-icon>
            <span>{{ t$('userManagement.home.createLabel') }}</span>
          </button>
        </router-link>
      </div>
    </h2>
    <div class="alert alert-warning" v-if="!isFetching && userManagements?.length === 0">
      <span>{{ t$('userManagement.home.notFound') }}</span>
    </div>
    <div class="table-responsive" v-if="userManagements?.length > 0">
      <table class="table table-striped" aria-describedby="page-heading">
        <thead>
          <tr>
            <jhi-sort-header field-name="login" :current-order="propOrder" :reverse="reverse" @sort="changeOrder"
              ><span>{{ t$('userManagement.login') }}</span></jhi-sort-header
            >
            <jhi-sort-header field-name="email" :current-order="propOrder" :reverse="reverse" @sort="changeOrder"
              ><span>{{ t$('userManagement.email') }}</span></jhi-sort-header
            >
            <jhi-sort-header field-name="activated" :current-order="propOrder" :reverse="reverse" @sort="changeOrder"
              ><span>{{ t$('userManagement.activated') }}</span></jhi-sort-header
            >
            <jhi-sort-header field-name="langKey" :current-order="propOrder" :reverse="reverse" @sort="changeOrder"
              ><span>{{ t$('userManagement.langKey') }}</span></jhi-sort-header
            >
            <jhi-sort-header field-name="createdDate" :current-order="propOrder" :reverse="reverse" @sort="changeOrder"
              ><span>{{ t$('userManagement.createdDate') }}</span></jhi-sort-header
            >
            <jhi-sort-header field-name="lastModifiedBy" :current-order="propOrder" :reverse="reverse" @sort="changeOrder"
              ><span>{{ t$('userManagement.lastModifiedBy') }}</span></jhi-sort-header
            >
            <jhi-sort-header field-name="lastModifiedDate" :current-order="propOrder" :reverse="reverse" @sort="changeOrder"
              ><span>{{ t$('userManagement.lastModifiedDate') }}</span></jhi-sort-header
            >
            <th scope="col">
              <span>{{ t$('userManagement.profiles') }}</span>
            </th>
            <th scope="col"></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="userManagement in userManagements" :key="userManagement.login" data-cy="entityTable">
            <td>
              <router-link :to="{ name: 'UserManagementView', params: { userManagementId: userManagement.login } }">{{
                userManagement.login
              }}</router-link>
            </td>
            <td>{{ userManagement.email }}</td>
            <td>
              <button class="btn btn-danger btn-sm deactivated" @click="setActive(userManagement, true)" v-if="!userManagement.activated">
                {{ t$('userManagement.deactivated') }}
              </button>
              <button
                class="btn btn-success btn-sm"
                @click="setActive(userManagement, false)"
                v-else
                :disabled="username === userManagement.login"
              >
                {{ t$('userManagement.activated') }}
              </button>
            </td>
            <td>{{ userManagement.langKey }}</td>
            <td>{{ dateFormat.formatDateShort(userManagement.createdDate) || '' }}</td>
            <td>{{ userManagement.lastModifiedBy }}</td>
            <td>{{ dateFormat.formatDateShort(userManagement.lastModifiedDate) || '' }}</td>
            <td>
              <div v-for="authority in userManagement.authorities" :key="authority">
                <span class="badge bg-info">{{ authority }}</span>
              </div>
            </td>
            <td class="text-end">
              <div class="btn-group">
                <router-link
                  :to="{ name: 'UserManagementView', params: { userManagementId: userManagement.login } }"
                  custom
                  v-slot="{ navigate }"
                >
                  <button @click="navigate" class="btn btn-info btn-sm details" data-cy="entityDetailsButton">
                    <font-awesome-icon icon="eye"></font-awesome-icon>
                    <span class="d-none d-md-inline">{{ t$('entity.action.view') }}</span>
                  </button>
                </router-link>
                <router-link
                  :to="{ name: 'UserManagementEdit', params: { userManagementId: userManagement.login } }"
                  custom
                  v-slot="{ navigate }"
                >
                  <button @click="navigate" class="btn btn-primary btn-sm edit" data-cy="entityEditButton">
                    <font-awesome-icon icon="pencil"></font-awesome-icon>
                    <span class="d-none d-md-inline">{{ t$('entity.action.edit') }}</span>
                  </button>
                </router-link>
                <b-button
                  @click="prepareRemove(userManagement)"
                  variant="danger"
                  size="sm"
                  :disabled="username === userManagement.login"
                  data-cy="entityDeleteButton"
                >
                  <font-awesome-icon icon="trash"></font-awesome-icon>
                  <span class="d-none d-md-inline">{{ t$('entity.action.delete') }}</span>
                </b-button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <b-modal ref="removeEntity" id="removeEntity" title-tag="h4">
      <template #title>
        <span data-cy="userManagementDeleteDialogHeading">{{ t$('entity.delete.title') }}</span>
      </template>
      <p id="jhi-delete-userManagement-heading">{{ t$('userManagement.delete.question', { id: removeId }) }}</p>
      <template #footer>
        <div>
          <button type="button" class="btn btn-secondary" @click="closeDialog()">
            <font-awesome-icon icon="ban"></font-awesome-icon>&nbsp;<span>{{ t$('entity.action.cancel') }}</span>
          </button>
          <button
            type="button"
            class="btn btn-danger"
            id="jhi-confirm-delete-userManagement"
            data-cy="entityConfirmDeleteButton"
            @click="removeUserManagement"
          >
            <font-awesome-icon icon="trash"></font-awesome-icon>&nbsp;<span>{{ t$('entity.action.delete') }}</span>
          </button>
        </div>
      </template>
    </b-modal>
    <div v-show="userManagements?.length > 0">
      <div class="d-flex justify-content-center">
        <jhi-item-count :page="page" :total="totalItems" :items-per-page="itemsPerPage"></jhi-item-count>
      </div>
      <div class="d-flex justify-content-center">
        <b-pagination :total-rows="totalItems" v-model="page" :per-page="itemsPerPage"></b-pagination>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { inject } from 'vue';
import { useI18n } from 'vue-i18n';

import { type AxiosError } from 'axios';

import { alertServiceKey, useAlertService } from '@/shared/alert/alert.service';
import { useDateFormat, useEntityList, useEntityRemove, useCurrentAccount } from '@/composables';
import { type IUserManagement } from './user-management.model';

import UserManagementService, { userManagementServiceKey } from './user-management.service';

defineOptions({ name: 'UserManagement' });

const { t: t$ } = useI18n();
const dateFormat = useDateFormat();
const userManagementService = inject(userManagementServiceKey, () => new UserManagementService());
const alertService = inject(alertServiceKey, () => useAlertService(), true);
const { username } = useCurrentAccount();

const {
  items: userManagements,
  isFetching,
  reload,
  propOrder,
  reverse,
  changeOrder,
  page,
  itemsPerPage,
  totalItems,
} = useEntityList({
  retrieve: query => userManagementService().retrieve(query),
  pagination: 'pagination',
  onError: error => alertService.showHttpError((error as AxiosError).response),
});

const {
  removeId,
  removeEntity,
  prepareRemove,
  closeDialog,
  confirmRemove: removeUserManagement,
} = useEntityRemove({
  alertService,
  getId: (instance: IUserManagement) => instance.login!,
  remove: id => userManagementService().delete(id),
  removedMessage: id => t$('userManagement.deleted', { param: id }).toString(),
  onRemoved: () => reload(),
});

const setActive = async (userManagement: IUserManagement, activated: boolean) => {
  try {
    await userManagementService().update({ ...userManagement, activated });
    reload();
  } catch (error) {
    alertService.showHttpError((error as AxiosError).response);
  }
};

defineExpose({
  userManagements,
  propOrder,
  page,
  prepareRemove,
  removeUserManagement,
  setActive,
});
</script>
