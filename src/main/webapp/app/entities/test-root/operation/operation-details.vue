<template>
  <div class="d-flex justify-content-center">
    <div class="col-8">
      <div>
        <h2 class="jh-entity-heading" data-cy="operationDetailsHeading">
          <span>{{ t$('jhipsterSampleApplicationVueApp.testRootOperation.detail.title') }}</span>
        </h2>
        <hr />
        <dl class="row-md jh-entity-details">
          <dt>
            <span>{{ t$('global.field.id') }}</span>
          </dt>
          <dd>
            <span>{{ operation.id }}</span>
          </dd>
          <dt>
            <span>{{ t$('jhipsterSampleApplicationVueApp.testRootOperation.date') }}</span>
          </dt>
          <dd>
            <span v-if="operation.date">{{ dateFormat.formatDateLong(operation.date) }}</span>
          </dd>
          <dt>
            <span>{{ t$('jhipsterSampleApplicationVueApp.testRootOperation.description') }}</span>
          </dt>
          <dd>
            <span>{{ operation.description }}</span>
          </dd>
          <dt>
            <span>{{ t$('jhipsterSampleApplicationVueApp.testRootOperation.amount') }}</span>
          </dt>
          <dd>
            <span>{{ operation.amount }}</span>
          </dd>
          <dt>
            <span>{{ t$('jhipsterSampleApplicationVueApp.testRootOperation.bankAccount') }}</span>
          </dt>
          <dd>
            <div v-if="operation.bankAccount">
              <router-link :to="{ name: 'BankAccountMySuffixView', params: { bankAccountId: operation.bankAccount.id } }">{{
                operation.bankAccount.name
              }}</router-link>
            </div>
          </dd>
          <dt>
            <span>{{ t$('jhipsterSampleApplicationVueApp.testRootOperation.label') }}</span>
          </dt>
          <dd>
            <span v-for="(label, i) in operation.labels" :key="label.id"
              >{{ i > 0 ? ', ' : '' }}
              <router-link :to="{ name: 'LabelView', params: { labelId: label.id } }">{{ label.labelName }}</router-link>
            </span>
          </dd>
        </dl>
        <button type="button" @click="previousState()" class="btn btn-info" data-cy="entityDetailsBackButton">
          <font-awesome-icon icon="arrow-left"></font-awesome-icon>&nbsp;<span>{{ t$('entity.action.back') }}</span>
        </button>
        <router-link
          v-if="operation.id"
          :to="{ name: 'OperationEdit', params: { operationId: operation.id } }"
          custom
          v-slot="{ navigate }"
        >
          <button @click="navigate" class="btn btn-primary">
            <font-awesome-icon icon="pencil"></font-awesome-icon>&nbsp;<span>{{ t$('entity.action.edit') }}</span>
          </button>
        </router-link>
        <b-button v-if="operation.id" @click="prepareRemove(operation)" variant="danger" data-cy="entityDeleteButton">
          <font-awesome-icon icon="trash"></font-awesome-icon>&nbsp;<span>{{ t$('entity.action.delete') }}</span>
        </b-button>
      </div>
    </div>
  </div>
  <b-modal ref="removeEntity" id="removeEntity" title-tag="h4">
    <template #title>
      <span data-cy="operationDeleteDialogHeading">{{ t$('entity.delete.title') }}</span>
    </template>
    <p id="jhi-delete-operation-heading">{{ t$('jhipsterSampleApplicationVueApp.testRootOperation.delete.question', { id: removeId }) }}</p>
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
</template>

<script setup lang="ts">
import { inject } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRoute, useRouter } from 'vue-router';

import { alertServiceKey, useAlertService } from '@/shared/alert/alert.service';
import { useDateFormat, useEntityRemove, useControlledRequest, useEntityLoadError } from '@/composables';
import { type IOperation } from './operation.model';

import OperationService, { operationServiceKey } from './operation.service';

defineOptions({ name: 'OperationDetails' });

const { t: t$ } = useI18n();
const dateFormat = useDateFormat();
const operationService = inject(operationServiceKey, () => new OperationService());
const alertService = inject(alertServiceKey, () => useAlertService(), true);

const route = useRoute();
const router = useRouter();

const previousState = () => router.go(-1);
const { data: operation } = useControlledRequest((id, { signal }) => operationService().find(id, { signal }), {
  // The router reuses the component when the id of the route changes.
  params: () => route.params?.operationId as string | undefined,
  initialData: (): IOperation => ({}),
  onError: useEntityLoadError(alertService),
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
  onRemoved: () => router.push({ name: 'Operation' }),
});

defineExpose({
  operation,
  previousState,
  prepareRemove,
  removeOperation,
});
</script>
