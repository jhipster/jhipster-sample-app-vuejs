<template>
  <div class="d-flex justify-content-center">
    <div class="col-8">
      <form name="editForm" novalidate @submit.prevent="save()">
        <h2 id="jhi-operation-heading" data-cy="OperationCreateUpdateHeading">
          {{ t$('jhipsterSampleApplicationVueApp.testRootOperation.home.createOrEditLabel') }}
        </h2>
        <div>
          <div class="mb-3" v-if="operation.id">
            <label class="form-label" for="id">{{ t$('global.field.id') }}</label>
            <input type="text" class="form-control" id="id" name="id" v-model="operation.id" readonly />
          </div>
          <div class="mb-3">
            <label class="form-label" for="operation-date">{{ t$('jhipsterSampleApplicationVueApp.testRootOperation.date') }}</label>
            <div class="d-flex">
              <input
                id="operation-date"
                data-cy="date"
                type="datetime-local"
                class="form-control"
                name="date"
                :class="{
                  'is-valid': v$.date.$dirty && !v$.date.$invalid,
                  'is-invalid': v$.date.$dirty && v$.date.$invalid,
                  'is-touched': v$.date.$dirty,
                }"
                @blur="v$.date.$touch()"
                required
                :value="dateFormat.convertDateTimeFromServer(v$.date.$model)"
                @change="dateFormat.updateInstantField('date', $event)"
              />
            </div>
            <div v-if="v$.date.$anyDirty && v$.date.$invalid">
              <small class="form-text text-danger" v-for="error of v$.date.$errors" :key="error.$uid">{{ error.$message }}</small>
            </div>
          </div>
          <div class="mb-3">
            <label class="form-label" for="operation-description">{{
              t$('jhipsterSampleApplicationVueApp.testRootOperation.description')
            }}</label>
            <input
              type="text"
              class="form-control"
              name="description"
              id="operation-description"
              data-cy="description"
              :class="{
                'is-valid': v$.description.$dirty && !v$.description.$invalid,
                'is-invalid': v$.description.$dirty && v$.description.$invalid,
                'is-touched': v$.description.$dirty,
              }"
              @blur="v$.description.$touch()"
              v-model="v$.description.$model"
            />
            <div v-if="v$.description.$anyDirty && v$.description.$invalid">
              <small class="form-text text-danger" v-for="error of v$.description.$errors" :key="error.$uid">{{ error.$message }}</small>
            </div>
          </div>
          <div class="mb-3">
            <label class="form-label" for="operation-amount">{{ t$('jhipsterSampleApplicationVueApp.testRootOperation.amount') }}</label>
            <input
              type="number"
              class="form-control"
              name="amount"
              id="operation-amount"
              data-cy="amount"
              :class="{
                'is-valid': v$.amount.$dirty && !v$.amount.$invalid,
                'is-invalid': v$.amount.$dirty && v$.amount.$invalid,
                'is-touched': v$.amount.$dirty,
              }"
              @blur="v$.amount.$touch()"
              v-model.number="v$.amount.$model"
              required
            />
            <div v-if="v$.amount.$anyDirty && v$.amount.$invalid">
              <small class="form-text text-danger" v-for="error of v$.amount.$errors" :key="error.$uid">{{ error.$message }}</small>
            </div>
          </div>
          <div class="mb-3">
            <label class="form-label" for="operation-bankAccount">{{
              t$('jhipsterSampleApplicationVueApp.testRootOperation.bankAccount')
            }}</label>
            <select
              class="form-select"
              id="operation-bankAccount"
              data-cy="bankAccount"
              name="bankAccount"
              @blur="v$.bankAccount.$touch()"
              v-model="operation.bankAccount"
            >
              <option :value="null"></option>
              <option
                :value="
                  operation.bankAccount && bankAccountOption.id === operation.bankAccount.id ? operation.bankAccount : bankAccountOption
                "
                v-for="bankAccountOption in bankAccounts"
                :key="bankAccountOption.id"
              >
                {{ bankAccountOption.name }}
              </option>
            </select>
          </div>
          <div v-if="v$.bankAccount.$anyDirty && v$.bankAccount.$invalid">
            <small class="form-text text-danger" v-for="error of v$.bankAccount.$errors" :key="error.$uid">{{ error.$message }}</small>
          </div>
          <div class="mb-3">
            <label class="form-label" for="operation-labels">{{ t$('jhipsterSampleApplicationVueApp.testRootOperation.label') }}</label>
            <select
              class="form-select"
              id="operation-labels"
              data-cy="label"
              multiple
              name="label"
              v-if="operation.labels !== undefined"
              @blur="v$.labels.$touch()"
              v-model="operation.labels"
            >
              <option :value="getSelected(operation.labels, labelOption, 'id')" v-for="labelOption in labels" :key="labelOption.id">
                {{ labelOption.labelName }}
              </option>
            </select>
          </div>
          <div v-if="v$.labels.$anyDirty && v$.labels.$invalid">
            <small class="form-text text-danger" v-for="error of v$.labels.$errors" :key="error.$uid">{{ error.$message }}</small>
          </div>
        </div>
        <div>
          <button type="button" id="cancel-save" data-cy="entityCreateCancelButton" class="btn btn-info" @click="previousState()">
            <font-awesome-icon icon="arrow-left"></font-awesome-icon>&nbsp;<span>{{ t$('entity.action.back') }}</span>
          </button>
          <button type="submit" id="save-entity" data-cy="entityCreateSaveButton" :disabled="isSaving || isLoading" class="btn btn-primary">
            <font-awesome-icon icon="floppy-disk"></font-awesome-icon>&nbsp;<span>{{ t$('entity.action.save') }}</span>
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { inject, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRoute, useRouter } from 'vue-router';

import { type AxiosError } from 'axios';

import { alertServiceKey, useAlertService } from '@/shared/alert/alert.service';
import {
  useControlledRequest,
  useDateFormat,
  useEntityOptions,
  useEntityLoadError,
  useEntitySave,
  useEntityValidation,
} from '@/composables';

import BankAccountMySuffixService, {
  bankAccountServiceKey,
} from '@/entities/test-root/bank-account-my-suffix/bank-account-my-suffix.service';
import LabelService, { labelServiceKey } from '@/entities/test-root/label/label.service';
import { type IOperation, Operation } from './operation.model';
import OperationService, { operationServiceKey } from './operation.service';

defineOptions({ name: 'OperationUpdate' });

const operationService = inject(operationServiceKey, () => new OperationService());
const alertService = inject(alertServiceKey, () => useAlertService(), true);
const showLoadError = (error: unknown) => alertService.showHttpError((error as AxiosError).response);

const newOperation = (): IOperation => {
  const entity = new Operation();
  entity.labels = [];
  return entity;
};

const bankAccountService = inject(bankAccountServiceKey, () => new BankAccountMySuffixService());

const bankAccounts = useEntityOptions(options => bankAccountService().retrieve(options), showLoadError);

const labelService = inject(labelServiceKey, () => new LabelService());

const labels = useEntityOptions(options => labelService().retrieve(options), showLoadError);

const route = useRoute();
const router = useRouter();

const previousState = () => router.go(-1);

const { data: operation, isLoading } = useControlledRequest(
  // The server gives null for a collection without values, the select of the collection edits an array.
  async (id, { signal }) => {
    const entity = await operationService().find(id, { signal });
    return {
      ...entity,
      labels: entity.labels ?? [],
    };
  },
  {
    // The router reuses the component when the id of the route changes, and an update without id is a new entity.
    params: () => route.params?.operationId as string | undefined,
    initialData: newOperation,
    onError: useEntityLoadError(alertService),
  },
);
const dateFormat = useDateFormat({ entityRef: operation });

const { t: t$ } = useI18n();
// The messages of the fields the server refused.
const serverErrors = ref<Record<string, string[]>>({});
const v$ = useEntityValidation(
  operation,
  {
    date: { required: true },
    description: {},
    amount: { required: true },
    bankAccount: {},
    labels: {},
  },
  serverErrors,
);

// The router reuses the component when the id of the route changes: the fields of the other entity are not touched yet,
// nor refused by the server.
watch(
  () => route.params?.operationId,
  () => {
    serverErrors.value = {};
    v$.value.$reset();
  },
);

const { isSaving, save: saveEntity } = useEntitySave({
  alertService,
  isUpdate: () => Boolean(operation.value.id),
  create: () => operationService().create(operation.value),
  update: () => operationService().update(operation.value),
  getId: saved => saved.id,
  createdMessage: id => t$('jhipsterSampleApplicationVueApp.testRootOperation.created', { param: id }).toString(),
  updatedMessage: id => t$('jhipsterSampleApplicationVueApp.testRootOperation.updated', { param: id }).toString(),
  onSaved: () => previousState(),
  serverErrors,
  serverErrorProperties: ['date', 'description', 'amount', 'bankAccount', 'labels'],
});

const save = async () => {
  // The messages of the server are of the values it was sent: the rules of the client decide of the new ones.
  serverErrors.value = {};
  if (v$.value.$invalid) {
    // The fields are marked and their errors shown, nothing is sent.
    v$.value.$touch();
    return;
  }
  await saveEntity();
  if (Object.keys(serverErrors.value).length > 0) {
    // The fields the server refused are marked with its messages.
    v$.value.$touch();
  }
};

// The server gives null for a collection without values.
const getSelected = <T extends object>(selectedVals: T[] | null | undefined, option: T, pkField = 'id'): T =>
  selectedVals?.find(value => (option as Record<string, unknown>)[pkField] === (value as Record<string, unknown>)[pkField]) ?? option;

defineExpose({
  operationService,
  alertService,
  operation,
  isLoading,
  isSaving,
  save,
  previousState,
  v$,
  dateFormat,
});
</script>
