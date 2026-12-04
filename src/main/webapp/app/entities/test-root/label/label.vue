<template>
  <div>
    <h2 id="page-heading" data-cy="LabelHeading">
      <span id="label">{{ t$('jhipsterSampleApplicationVueApp.testRootLabel.home.title') }}</span>
      <div class="d-flex justify-content-end">
        <button class="btn btn-info me-2" @click="reload" :disabled="isFetching">
          <font-awesome-icon icon="arrows-rotate" :spin="isFetching"></font-awesome-icon>
          <span>{{ t$('jhipsterSampleApplicationVueApp.testRootLabel.home.refreshListLabel') }}</span>
        </button>
        <router-link :to="{ name: 'LabelCreate' }" custom v-slot="{ navigate }">
          <button @click="navigate" id="jh-create-entity" data-cy="entityCreateButton" class="btn btn-primary">
            <font-awesome-icon icon="plus"></font-awesome-icon>
            <span>{{ t$('jhipsterSampleApplicationVueApp.testRootLabel.home.createLabel') }}</span>
          </button>
        </router-link>
      </div>
    </h2>
    <div class="alert alert-warning" v-if="!isFetching && labels?.length === 0">
      <span>{{ t$('jhipsterSampleApplicationVueApp.testRootLabel.home.notFound') }}</span>
    </div>
    <div class="table-responsive" v-if="labels?.length > 0">
      <table class="table table-striped" aria-describedby="page-heading">
        <thead>
          <tr>
            <jhi-sort-header field-name="id" :current-order="propOrder" :reverse="reverse" @sort="changeOrder"
              ><span>{{ t$('global.field.id') }}</span></jhi-sort-header
            >
            <jhi-sort-header field-name="labelName" :current-order="propOrder" :reverse="reverse" @sort="changeOrder"
              ><span>{{ t$('jhipsterSampleApplicationVueApp.testRootLabel.labelName') }}</span></jhi-sort-header
            >
            <th scope="col"></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="label in labels" :key="label.id" data-cy="entityTable">
            <td>
              <router-link :to="{ name: 'LabelView', params: { labelId: label.id } }">{{ label.id }}</router-link>
            </td>
            <td>{{ label.labelName }}</td>
            <td class="text-end">
              <div class="btn-group">
                <router-link :to="{ name: 'LabelView', params: { labelId: label.id } }" custom v-slot="{ navigate }">
                  <button @click="navigate" class="btn btn-info btn-sm details" data-cy="entityDetailsButton">
                    <font-awesome-icon icon="eye"></font-awesome-icon>
                    <span class="d-none d-md-inline">{{ t$('entity.action.view') }}</span>
                  </button>
                </router-link>
                <router-link :to="{ name: 'LabelEdit', params: { labelId: label.id } }" custom v-slot="{ navigate }">
                  <button @click="navigate" class="btn btn-primary btn-sm edit" data-cy="entityEditButton">
                    <font-awesome-icon icon="pencil"></font-awesome-icon>
                    <span class="d-none d-md-inline">{{ t$('entity.action.edit') }}</span>
                  </button>
                </router-link>
                <b-button @click="prepareRemove(label)" variant="danger" size="sm" data-cy="entityDeleteButton">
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
        <span data-cy="labelDeleteDialogHeading">{{ t$('entity.delete.title') }}</span>
      </template>
      <p id="jhi-delete-label-heading">{{ t$('jhipsterSampleApplicationVueApp.testRootLabel.delete.question', { id: removeId }) }}</p>
      <template #footer>
        <div>
          <button type="button" class="btn btn-secondary" @click="closeDialog()">
            <font-awesome-icon icon="ban"></font-awesome-icon>&nbsp;<span>{{ t$('entity.action.cancel') }}</span>
          </button>
          <button
            type="button"
            class="btn btn-danger"
            id="jhi-confirm-delete-label"
            data-cy="entityConfirmDeleteButton"
            @click="removeLabel"
          >
            <font-awesome-icon icon="trash"></font-awesome-icon>&nbsp;<span>{{ t$('entity.action.delete') }}</span>
          </button>
        </div>
      </template>
    </b-modal>
    <div v-show="labels?.length > 0">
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
import { useEntityList, useEntityRemove } from '@/composables';
import { type ILabel } from './label.model';

import LabelService, { labelServiceKey } from './label.service';

defineOptions({ name: 'Label' });

const { t: t$ } = useI18n();
const labelService = inject(labelServiceKey, () => new LabelService());
const alertService = inject(alertServiceKey, () => useAlertService(), true);

const {
  items: labels,
  isFetching,
  reload,
  propOrder,
  reverse,
  changeOrder,
  page,
  itemsPerPage,
  totalItems,
} = useEntityList({
  retrieve: query => labelService().retrieve(query),
  pagination: 'pagination',
  onError: error => alertService.showHttpError((error as AxiosError).response),
});

const {
  removeId,
  removeEntity,
  prepareRemove,
  closeDialog,
  confirmRemove: removeLabel,
} = useEntityRemove({
  alertService,
  getId: (instance: ILabel) => instance.id!,
  remove: id => labelService().delete(id),
  removedMessage: id => t$('jhipsterSampleApplicationVueApp.testRootLabel.deleted', { param: id }).toString(),
  onRemoved: () => reload(),
});

defineExpose({
  labels,
  propOrder,
  page,
  prepareRemove,
  removeLabel,
});
</script>
