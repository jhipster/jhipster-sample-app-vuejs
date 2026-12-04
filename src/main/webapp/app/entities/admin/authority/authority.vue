<template>
  <div>
    <h2 id="page-heading" data-cy="AuthorityHeading">
      <span id="authority">{{ t$('jhipsterSampleApplicationVueApp.adminAuthority.home.title') }}</span>
      <div class="d-flex justify-content-end">
        <button class="btn btn-info me-2" @click="reload" :disabled="isFetching">
          <font-awesome-icon icon="arrows-rotate" :spin="isFetching"></font-awesome-icon>
          <span>{{ t$('jhipsterSampleApplicationVueApp.adminAuthority.home.refreshListLabel') }}</span>
        </button>
        <router-link :to="{ name: 'AuthorityCreate' }" custom v-slot="{ navigate }">
          <button @click="navigate" id="jh-create-entity" data-cy="entityCreateButton" class="btn btn-primary">
            <font-awesome-icon icon="plus"></font-awesome-icon>
            <span>{{ t$('jhipsterSampleApplicationVueApp.adminAuthority.home.createLabel') }}</span>
          </button>
        </router-link>
      </div>
    </h2>
    <div class="alert alert-warning" v-if="!isFetching && authorities?.length === 0">
      <span>{{ t$('jhipsterSampleApplicationVueApp.adminAuthority.home.notFound') }}</span>
    </div>
    <div class="table-responsive" v-if="authorities?.length > 0">
      <table class="table table-striped" aria-describedby="page-heading">
        <thead>
          <tr>
            <th scope="col">
              <span>{{ t$('jhipsterSampleApplicationVueApp.adminAuthority.name') }}</span>
            </th>
            <th scope="col"></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="authority in authorities" :key="authority.name" data-cy="entityTable">
            <td>
              <router-link :to="{ name: 'AuthorityView', params: { authorityId: authority.name } }">{{ authority.name }}</router-link>
            </td>
            <td class="text-end">
              <div class="btn-group">
                <router-link :to="{ name: 'AuthorityView', params: { authorityId: authority.name } }" custom v-slot="{ navigate }">
                  <button @click="navigate" class="btn btn-info btn-sm details" data-cy="entityDetailsButton">
                    <font-awesome-icon icon="eye"></font-awesome-icon>
                    <span class="d-none d-md-inline">{{ t$('entity.action.view') }}</span>
                  </button>
                </router-link>
                <router-link :to="{ name: 'AuthorityEdit', params: { authorityId: authority.name } }" custom v-slot="{ navigate }">
                  <button @click="navigate" class="btn btn-primary btn-sm edit" data-cy="entityEditButton">
                    <font-awesome-icon icon="pencil"></font-awesome-icon>
                    <span class="d-none d-md-inline">{{ t$('entity.action.edit') }}</span>
                  </button>
                </router-link>
                <b-button @click="prepareRemove(authority)" variant="danger" size="sm" data-cy="entityDeleteButton">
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
        <span data-cy="authorityDeleteDialogHeading">{{ t$('entity.delete.title') }}</span>
      </template>
      <p id="jhi-delete-authority-heading">{{ t$('jhipsterSampleApplicationVueApp.adminAuthority.delete.question', { id: removeId }) }}</p>
      <template #footer>
        <div>
          <button type="button" class="btn btn-secondary" @click="closeDialog()">
            <font-awesome-icon icon="ban"></font-awesome-icon>&nbsp;<span>{{ t$('entity.action.cancel') }}</span>
          </button>
          <button
            type="button"
            class="btn btn-danger"
            id="jhi-confirm-delete-authority"
            data-cy="entityConfirmDeleteButton"
            @click="removeAuthority"
          >
            <font-awesome-icon icon="trash"></font-awesome-icon>&nbsp;<span>{{ t$('entity.action.delete') }}</span>
          </button>
        </div>
      </template>
    </b-modal>
  </div>
</template>

<script setup lang="ts">
import { inject } from 'vue';
import { useI18n } from 'vue-i18n';

import { type AxiosError } from 'axios';

import { alertServiceKey, useAlertService } from '@/shared/alert/alert.service';
import { useEntityList, useEntityRemove } from '@/composables';
import { type IAuthority } from './authority.model';

import AuthorityService, { authorityServiceKey } from './authority.service';

defineOptions({ name: 'Authority' });

const { t: t$ } = useI18n();
const authorityService = inject(authorityServiceKey, () => new AuthorityService());
const alertService = inject(alertServiceKey, () => useAlertService(), true);

const {
  items: authorities,
  isFetching,
  reload,
} = useEntityList({
  retrieve: query => authorityService().retrieve(query),
  onError: error => alertService.showHttpError((error as AxiosError).response),
});

const {
  removeId,
  removeEntity,
  prepareRemove,
  closeDialog,
  confirmRemove: removeAuthority,
} = useEntityRemove({
  alertService,
  getId: (instance: IAuthority) => instance.name!,
  remove: id => authorityService().delete(id),
  removedMessage: id => t$('jhipsterSampleApplicationVueApp.adminAuthority.deleted', { param: id }).toString(),
  onRemoved: () => reload(),
});

defineExpose({
  authorities,
  prepareRemove,
  removeAuthority,
});
</script>
