<template>
  <div>
    <h2 id="page-heading" data-cy="OperationHeading">
      <span id="operation">{{ t$('jhipsterSampleApplicationVueApp.testRootOperation.home.title') }}</span>
      <div class="d-flex justify-content-end">
        <button class="btn btn-info me-2" @click="reload" :disabled="isFetching">
          <font-awesome-icon icon="arrows-rotate" :spin="isFetching"></font-awesome-icon>
          <span>{{ t$('jhipsterSampleApplicationVueApp.testRootOperation.home.refreshListLabel') }}</span>
        </button>
        <router-link :to="{ name: 'OperationCreate' }" custom v-slot="{ navigate }">
          <button @click="navigate" id="jh-create-entity" data-cy="entityCreateButton" class="btn btn-primary">
            <font-awesome-icon icon="plus"></font-awesome-icon>
            <span>{{ t$('jhipsterSampleApplicationVueApp.testRootOperation.home.createLabel') }}</span>
          </button>
        </router-link>
      </div>
    </h2>
    <div class="alert alert-warning" v-if="!isFetching && operations?.length === 0">
      <span>{{ t$('jhipsterSampleApplicationVueApp.testRootOperation.home.notFound') }}</span>
    </div>
    <div class="table-responsive" v-if="operations?.length > 0">
      <table class="table table-striped" aria-describedby="page-heading">
        <thead>
          <tr>
            <jhi-sort-header field-name="id" :current-order="propOrder" :reverse="reverse" @sort="changeOrder"
              ><span>{{ t$('global.field.id') }}</span></jhi-sort-header
            >
            <jhi-sort-header field-name="date" :current-order="propOrder" :reverse="reverse" @sort="changeOrder"
              ><span>{{ t$('jhipsterSampleApplicationVueApp.testRootOperation.date') }}</span></jhi-sort-header
            >
            <jhi-sort-header field-name="description" :current-order="propOrder" :reverse="reverse" @sort="changeOrder"
              ><span>{{ t$('jhipsterSampleApplicationVueApp.testRootOperation.description') }}</span></jhi-sort-header
            >
            <jhi-sort-header field-name="amount" :current-order="propOrder" :reverse="reverse" @sort="changeOrder"
              ><span>{{ t$('jhipsterSampleApplicationVueApp.testRootOperation.amount') }}</span></jhi-sort-header
            >
            <jhi-sort-header field-name="bankAccount.name" :current-order="propOrder" :reverse="reverse" @sort="changeOrder"
              ><span>{{ t$('jhipsterSampleApplicationVueApp.testRootOperation.bankAccount') }}</span></jhi-sort-header
            >
            <th scope="col"></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="operation in operations" :key="operation.id" data-cy="entityTable">
            <td>
              <router-link :to="{ name: 'OperationView', params: { operationId: operation.id } }">{{ operation.id }}</router-link>
            </td>
            <td>{{ dateFormat.formatDateShort(operation.date) || '' }}</td>
            <td>{{ operation.description }}</td>
            <td>{{ operation.amount }}</td>
            <td>
              <div v-if="operation.bankAccount">
                <router-link :to="{ name: 'BankAccountMySuffixView', params: { bankAccountId: operation.bankAccount.id } }">{{
                  operation.bankAccount.name
                }}</router-link>
              </div>
            </td>
            <td class="text-end">
              <div class="btn-group">
                <router-link :to="{ name: 'OperationView', params: { operationId: operation.id } }" custom v-slot="{ navigate }">
                  <button @click="navigate" class="btn btn-info btn-sm details" data-cy="entityDetailsButton">
                    <font-awesome-icon icon="eye"></font-awesome-icon>
                    <span class="d-none d-md-inline">{{ t$('entity.action.view') }}</span>
                  </button>
                </router-link>
                <router-link :to="{ name: 'OperationEdit', params: { operationId: operation.id } }" custom v-slot="{ navigate }">
                  <button @click="navigate" class="btn btn-primary btn-sm edit" data-cy="entityEditButton">
                    <font-awesome-icon icon="pencil"></font-awesome-icon>
                    <span class="d-none d-md-inline">{{ t$('entity.action.edit') }}</span>
                  </button>
                </router-link>
                <b-button @click="prepareRemove(operation)" variant="danger" size="sm" data-cy="entityDeleteButton">
                  <font-awesome-icon icon="trash"></font-awesome-icon>
                  <span class="d-none d-md-inline">{{ t$('entity.action.delete') }}</span>
                </b-button>
              </div>
            </td>
          </tr>
        </tbody>
        <span ref="infiniteScrollEl"></span>
      </table>
    </div>
    <b-modal ref="removeEntity" id="removeEntity" title-tag="h4">
      <template #title>
        <span data-cy="operationDeleteDialogHeading">{{ t$('entity.delete.title') }}</span>
      </template>
      <p id="jhi-delete-operation-heading">
        {{ t$('jhipsterSampleApplicationVueApp.testRootOperation.delete.question', { id: removeId }) }}
      </p>
      <template #footer>
        <div>
          <button type="button" class="btn btn-secondary" @click="closeDialog()">
            <font-awesome-icon icon="ban"></font-awesome-icon>&nbsp;<span>{{ t$('entity.action.cancel') }}</span>
          </button>
          <button
            type="button"
            class="btn btn-danger"
            id="jhi-confirm-delete-operation"
            data-cy="entityConfirmDeleteButton"
            @click="removeOperation"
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
import { useDateFormat, useEntityList, useEntityRemove } from '@/composables';
import { type IOperation } from './operation.model';

import OperationService, { operationServiceKey } from './operation.service';

defineOptions({ name: 'Operation' });

const { t: t$ } = useI18n();
const dateFormat = useDateFormat();
const operationService = inject(operationServiceKey, () => new OperationService());
const alertService = inject(alertServiceKey, () => useAlertService(), true);

const {
  items: operations,
  isFetching,
  reload,
  propOrder,
  reverse,
  changeOrder,
  infiniteScrollEl,
} = useEntityList({
  retrieve: query => operationService().retrieve(query),
  pagination: 'infinite-scroll',
  onError: error => alertService.showHttpError((error as AxiosError).response),
});

const {
  removeId,
  removeEntity,
  prepareRemove,
  closeDialog,
  confirmRemove: removeOperation,
} = useEntityRemove({
  alertService,
  getId: (instance: IOperation) => instance.id!,
  remove: id => operationService().delete(id),
  removedMessage: id => t$('jhipsterSampleApplicationVueApp.testRootOperation.deleted', { param: id }).toString(),
  onRemoved: () => reload(),
});

defineExpose({
  operations,
  propOrder,
  prepareRemove,
  removeOperation,
});
</script>
