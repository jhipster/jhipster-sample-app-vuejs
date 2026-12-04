<template>
  <div class="d-flex justify-content-center">
    <div class="col-8">
      <form name="editForm" novalidate @submit.prevent="save()">
        <h2 id="jhi-bank-account-my-suffix-heading" data-cy="BankAccountCreateUpdateHeading">
          {{ t$('jhipsterSampleApplicationVueApp.testRootBankAccount.home.createOrEditLabel') }}
        </h2>
        <div>
          <div class="mb-3" v-if="bankAccount.id">
            <label class="form-label" for="id">{{ t$('global.field.id') }}</label>
            <input type="text" class="form-control" id="id" name="id" v-model="bankAccount.id" readonly />
          </div>
          <div class="mb-3">
            <label class="form-label" for="bank-account-my-suffix-name">{{
              t$('jhipsterSampleApplicationVueApp.testRootBankAccount.name')
            }}</label>
            <input
              type="text"
              class="form-control"
              name="name"
              id="bank-account-my-suffix-name"
              data-cy="name"
              :class="{
                'is-valid': v$.name.$dirty && !v$.name.$invalid,
                'is-invalid': v$.name.$dirty && v$.name.$invalid,
                'is-touched': v$.name.$dirty,
              }"
              @blur="v$.name.$touch()"
              v-model="v$.name.$model"
              required
            />
            <div v-if="v$.name.$anyDirty && v$.name.$invalid">
              <small class="form-text text-danger" v-for="error of v$.name.$errors" :key="error.$uid">{{ error.$message }}</small>
            </div>
          </div>
          <div class="mb-3">
            <label class="form-label" for="bank-account-my-suffix-bankNumber">{{
              t$('jhipsterSampleApplicationVueApp.testRootBankAccount.bankNumber')
            }}</label>
            <input
              type="number"
              class="form-control"
              name="bankNumber"
              id="bank-account-my-suffix-bankNumber"
              data-cy="bankNumber"
              :class="{
                'is-valid': v$.bankNumber.$dirty && !v$.bankNumber.$invalid,
                'is-invalid': v$.bankNumber.$dirty && v$.bankNumber.$invalid,
                'is-touched': v$.bankNumber.$dirty,
              }"
              @blur="v$.bankNumber.$touch()"
              v-model.number="v$.bankNumber.$model"
            />
            <div v-if="v$.bankNumber.$anyDirty && v$.bankNumber.$invalid">
              <small class="form-text text-danger" v-for="error of v$.bankNumber.$errors" :key="error.$uid">{{ error.$message }}</small>
            </div>
          </div>
          <div class="mb-3">
            <label class="form-label" for="bank-account-my-suffix-agencyNumber">{{
              t$('jhipsterSampleApplicationVueApp.testRootBankAccount.agencyNumber')
            }}</label>
            <input
              type="number"
              class="form-control"
              name="agencyNumber"
              id="bank-account-my-suffix-agencyNumber"
              data-cy="agencyNumber"
              :class="{
                'is-valid': v$.agencyNumber.$dirty && !v$.agencyNumber.$invalid,
                'is-invalid': v$.agencyNumber.$dirty && v$.agencyNumber.$invalid,
                'is-touched': v$.agencyNumber.$dirty,
              }"
              @blur="v$.agencyNumber.$touch()"
              v-model.number="v$.agencyNumber.$model"
            />
            <div v-if="v$.agencyNumber.$anyDirty && v$.agencyNumber.$invalid">
              <small class="form-text text-danger" v-for="error of v$.agencyNumber.$errors" :key="error.$uid">{{ error.$message }}</small>
            </div>
          </div>
          <div class="mb-3">
            <label class="form-label" for="bank-account-my-suffix-lastOperationDuration">{{
              t$('jhipsterSampleApplicationVueApp.testRootBankAccount.lastOperationDuration')
            }}</label>
            <input
              type="number"
              class="form-control"
              name="lastOperationDuration"
              id="bank-account-my-suffix-lastOperationDuration"
              data-cy="lastOperationDuration"
              :class="{
                'is-valid': v$.lastOperationDuration.$dirty && !v$.lastOperationDuration.$invalid,
                'is-invalid': v$.lastOperationDuration.$dirty && v$.lastOperationDuration.$invalid,
                'is-touched': v$.lastOperationDuration.$dirty,
              }"
              @blur="v$.lastOperationDuration.$touch()"
              v-model.number="v$.lastOperationDuration.$model"
            />
            <div v-if="v$.lastOperationDuration.$anyDirty && v$.lastOperationDuration.$invalid">
              <small class="form-text text-danger" v-for="error of v$.lastOperationDuration.$errors" :key="error.$uid">{{
                error.$message
              }}</small>
            </div>
          </div>
          <div class="mb-3">
            <label class="form-label" for="bank-account-my-suffix-meanOperationDuration">{{
              t$('jhipsterSampleApplicationVueApp.testRootBankAccount.meanOperationDuration')
            }}</label>
            <input
              type="number"
              class="form-control"
              name="meanOperationDuration"
              id="bank-account-my-suffix-meanOperationDuration"
              data-cy="meanOperationDuration"
              :class="{
                'is-valid': v$.meanOperationDuration.$dirty && !v$.meanOperationDuration.$invalid,
                'is-invalid': v$.meanOperationDuration.$dirty && v$.meanOperationDuration.$invalid,
                'is-touched': v$.meanOperationDuration.$dirty,
              }"
              @blur="v$.meanOperationDuration.$touch()"
              v-model.number="v$.meanOperationDuration.$model"
            />
            <div v-if="v$.meanOperationDuration.$anyDirty && v$.meanOperationDuration.$invalid">
              <small class="form-text text-danger" v-for="error of v$.meanOperationDuration.$errors" :key="error.$uid">{{
                error.$message
              }}</small>
            </div>
          </div>
          <div class="mb-3">
            <label class="form-label" for="bank-account-my-suffix-balance">{{
              t$('jhipsterSampleApplicationVueApp.testRootBankAccount.balance')
            }}</label>
            <input
              type="number"
              class="form-control"
              name="balance"
              id="bank-account-my-suffix-balance"
              data-cy="balance"
              :class="{
                'is-valid': v$.balance.$dirty && !v$.balance.$invalid,
                'is-invalid': v$.balance.$dirty && v$.balance.$invalid,
                'is-touched': v$.balance.$dirty,
              }"
              @blur="v$.balance.$touch()"
              v-model.number="v$.balance.$model"
              required
            />
            <div v-if="v$.balance.$anyDirty && v$.balance.$invalid">
              <small class="form-text text-danger" v-for="error of v$.balance.$errors" :key="error.$uid">{{ error.$message }}</small>
            </div>
          </div>
          <div class="mb-3">
            <label class="form-label" for="bank-account-my-suffix-openingDay">{{
              t$('jhipsterSampleApplicationVueApp.testRootBankAccount.openingDay')
            }}</label>
            <b-input-group class="mb-3">
              <b-input-group-prepend>
                <b-form-datepicker
                  aria-controls="bank-account-my-suffix-openingDay"
                  v-model="v$.openingDay.$model"
                  name="openingDay"
                  class="form-control"
                  :locale="currentLanguage"
                  button-only
                  today-button
                  reset-button
                  close-button
                >
                </b-form-datepicker>
              </b-input-group-prepend>
              <b-form-input
                id="bank-account-my-suffix-openingDay"
                data-cy="openingDay"
                type="text"
                class="form-control"
                name="openingDay"
                :class="{
                  'is-valid': v$.openingDay.$dirty && !v$.openingDay.$invalid,
                  'is-invalid': v$.openingDay.$dirty && v$.openingDay.$invalid,
                  'is-touched': v$.openingDay.$dirty,
                }"
                @blur="v$.openingDay.$touch()"
                v-model="v$.openingDay.$model"
              />
            </b-input-group>
            <div v-if="v$.openingDay.$anyDirty && v$.openingDay.$invalid">
              <small class="form-text text-danger" v-for="error of v$.openingDay.$errors" :key="error.$uid">{{ error.$message }}</small>
            </div>
          </div>
          <div class="mb-3">
            <label class="form-label" for="bank-account-my-suffix-lastOperationDate">{{
              t$('jhipsterSampleApplicationVueApp.testRootBankAccount.lastOperationDate')
            }}</label>
            <div class="d-flex">
              <input
                id="bank-account-my-suffix-lastOperationDate"
                data-cy="lastOperationDate"
                type="datetime-local"
                class="form-control"
                name="lastOperationDate"
                :class="{
                  'is-valid': v$.lastOperationDate.$dirty && !v$.lastOperationDate.$invalid,
                  'is-invalid': v$.lastOperationDate.$dirty && v$.lastOperationDate.$invalid,
                  'is-touched': v$.lastOperationDate.$dirty,
                }"
                @blur="v$.lastOperationDate.$touch()"
                :value="dateFormat.convertDateTimeFromServer(v$.lastOperationDate.$model)"
                @change="dateFormat.updateInstantField('lastOperationDate', $event)"
              />
            </div>
            <div v-if="v$.lastOperationDate.$anyDirty && v$.lastOperationDate.$invalid">
              <small class="form-text text-danger" v-for="error of v$.lastOperationDate.$errors" :key="error.$uid">{{
                error.$message
              }}</small>
            </div>
          </div>
          <div class="mb-3 form-check">
            <input
              type="checkbox"
              class="form-check-input"
              name="active"
              id="bank-account-my-suffix-active"
              data-cy="active"
              :class="{
                'is-valid': v$.active.$dirty && !v$.active.$invalid,
                'is-invalid': v$.active.$dirty && v$.active.$invalid,
                'is-touched': v$.active.$dirty,
              }"
              @blur="v$.active.$touch()"
              v-model="v$.active.$model"
            />
            <label class="form-check-label" for="bank-account-my-suffix-active">{{
              t$('jhipsterSampleApplicationVueApp.testRootBankAccount.active')
            }}</label>
            <div v-if="v$.active.$anyDirty && v$.active.$invalid">
              <small class="form-text text-danger" v-for="error of v$.active.$errors" :key="error.$uid">{{ error.$message }}</small>
            </div>
          </div>
          <div class="mb-3">
            <label class="form-label" for="bank-account-my-suffix-accountType">{{
              t$('jhipsterSampleApplicationVueApp.testRootBankAccount.accountType')
            }}</label>
            <select
              class="form-select"
              name="accountType"
              :class="{
                'is-valid': v$.accountType.$dirty && !v$.accountType.$invalid,
                'is-invalid': v$.accountType.$dirty && v$.accountType.$invalid,
                'is-touched': v$.accountType.$dirty,
              }"
              @blur="v$.accountType.$touch()"
              v-model="v$.accountType.$model"
              id="bank-account-my-suffix-accountType"
              data-cy="accountType"
            >
              <option
                v-for="bankAccountType in bankAccountTypeValues"
                :key="bankAccountType"
                :value="bankAccountType"
                :label="t$('jhipsterSampleApplicationVueApp.BankAccountType.' + bankAccountType)"
              >
                {{ bankAccountType }}
              </option>
            </select>
            <div v-if="v$.accountType.$anyDirty && v$.accountType.$invalid">
              <small class="form-text text-danger" v-for="error of v$.accountType.$errors" :key="error.$uid">{{ error.$message }}</small>
            </div>
          </div>
          <div class="mb-3">
            <label class="form-label" for="bank-account-my-suffix-attachment">{{
              t$('jhipsterSampleApplicationVueApp.testRootBankAccount.attachment')
            }}</label>
            <div>
              <div v-if="bankAccount.attachment" class="form-text text-danger clearfix">
                <a class="pull-start" @click="dataUtils.openFile(bankAccount.attachmentContentType, bankAccount.attachment)">{{
                  t$('entity.action.open')
                }}</a><br />
                <span class="pull-start">{{ bankAccount.attachmentContentType }}, {{ dataUtils.byteSize(bankAccount.attachment) }}</span>
                <button
                  type="button"
                  @click="
                    bankAccount.attachment = undefined;
                    bankAccount.attachmentContentType = undefined;
                    v$.attachment.$touch();
                  "
                  class="btn btn-secondary btn-xs pull-end"
                >
                  <font-awesome-icon icon="xmark"></font-awesome-icon>
                </button>
              </div>
              <label for="file_attachment" class="btn btn-primary pull-end">{{ t$('entity.action.addblob') }}</label>
              <input
                type="file"
                ref="file_attachment"
                id="file_attachment"
                style="display: none"
                data-cy="attachment"
                @change="
                  dataUtils.setFileData($event, bankAccount, 'attachment', false);
                  v$.attachment.$touch();
                "
              />
            </div>
            <input
              type="hidden"
              class="form-control"
              name="attachment"
              id="bank-account-my-suffix-attachment"
              :class="{
                'is-valid': v$.attachment.$dirty && !v$.attachment.$invalid,
                'is-invalid': v$.attachment.$dirty && v$.attachment.$invalid,
                'is-touched': v$.attachment.$dirty,
              }"
              @blur="v$.attachment.$touch()"
              v-model="v$.attachment.$model"
            />
            <input
              type="hidden"
              class="form-control"
              name="attachmentContentType"
              id="bank-account-my-suffix-attachmentContentType"
              v-model="bankAccount.attachmentContentType"
            />
            <div v-if="v$.attachment.$anyDirty && v$.attachment.$invalid">
              <small class="form-text text-danger" v-for="error of v$.attachment.$errors" :key="error.$uid">{{ error.$message }}</small>
            </div>
          </div>
          <div class="mb-3">
            <label class="form-label" for="bank-account-my-suffix-description">{{
              t$('jhipsterSampleApplicationVueApp.testRootBankAccount.description')
            }}</label>
            <textarea
              class="form-control"
              name="description"
              id="bank-account-my-suffix-description"
              data-cy="description"
              :class="{
                'is-valid': v$.description.$dirty && !v$.description.$invalid,
                'is-invalid': v$.description.$dirty && v$.description.$invalid,
                'is-touched': v$.description.$dirty,
              }"
              @blur="v$.description.$touch()"
              v-model="v$.description.$model"
            ></textarea>
            <div v-if="v$.description.$anyDirty && v$.description.$invalid">
              <small class="form-text text-danger" v-for="error of v$.description.$errors" :key="error.$uid">{{ error.$message }}</small>
            </div>
          </div>
          <div class="mb-3">
            <label class="form-label" for="bank-account-my-suffix-user">{{
              t$('jhipsterSampleApplicationVueApp.testRootBankAccount.user')
            }}</label>
            <select
              class="form-select"
              id="bank-account-my-suffix-user"
              data-cy="user"
              name="user"
              @blur="v$.user.$touch()"
              v-model="bankAccount.user"
            >
              <option :value="null"></option>
              <option
                :value="bankAccount.user && userOption.id === bankAccount.user.id ? bankAccount.user : userOption"
                v-for="userOption in users"
                :key="userOption.id"
              >
                {{ userOption.login }}
              </option>
            </select>
          </div>
          <div v-if="v$.user.$anyDirty && v$.user.$invalid">
            <small class="form-text text-danger" v-for="error of v$.user.$errors" :key="error.$uid">{{ error.$message }}</small>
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
import { computed, inject, ref, watch } from 'vue';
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
import { currentLanguageKey } from '@/config/injection-keys';
import useDataUtils from '@/composables/data-utils';

import UserService, { userServiceKey } from '@/entities/user/user.service';
import { type IBankAccountMySuffix, BankAccountMySuffix } from './bank-account-my-suffix.model';
import BankAccountMySuffixService, { bankAccountServiceKey } from './bank-account-my-suffix.service';
import { BankAccountType } from '@/entities/enumerations/bank-account-type.model';

defineOptions({ name: 'BankAccountMySuffixUpdate' });

const bankAccountService = inject(bankAccountServiceKey, () => new BankAccountMySuffixService());
const alertService = inject(alertServiceKey, () => useAlertService(), true);
const showLoadError = (error: unknown) => alertService.showHttpError((error as AxiosError).response);

const newBankAccountMySuffix = (): IBankAccountMySuffix => {
  const entity = new BankAccountMySuffix();
  return entity;
};
const userService = inject(userServiceKey, () => new UserService());
const users = useEntityOptions(options => userService().retrieve(options), showLoadError);
const bankAccountTypeValues = ref<string[]>(Object.keys(BankAccountType));
const currentLanguage = inject(currentLanguageKey, () => computed(() => globalThis.navigator.language ?? 'en'), true);

const route = useRoute();
const router = useRouter();

const previousState = () => router.go(-1);

const { data: bankAccount, isLoading } = useControlledRequest((id, { signal }) => bankAccountService().find(id, { signal }), {
  // The router reuses the component when the id of the route changes, and an update without id is a new entity.
  params: () => route.params?.bankAccountId as string | undefined,
  initialData: newBankAccountMySuffix,
  onError: useEntityLoadError(alertService),
});
const dateFormat = useDateFormat({ entityRef: bankAccount });
const dataUtils = useDataUtils();

const { t: t$ } = useI18n();
// The messages of the fields the server refused.
const serverErrors = ref<Record<string, string[]>>({});
const v$ = useEntityValidation(
  bankAccount,
  {
    name: { required: true },
    bankNumber: {},
    agencyNumber: {},
    lastOperationDuration: {},
    meanOperationDuration: {},
    balance: { required: true },
    openingDay: {},
    lastOperationDate: {},
    active: {},
    accountType: {},
    attachment: {},
    description: {},
    user: {},
  },
  serverErrors,
);

// The router reuses the component when the id of the route changes: the fields of the other entity are not touched yet,
// nor refused by the server.
watch(
  () => route.params?.bankAccountId,
  () => {
    serverErrors.value = {};
    v$.value.$reset();
  },
);

const { isSaving, save: saveEntity } = useEntitySave({
  alertService,
  isUpdate: () => Boolean(bankAccount.value.id),
  create: () => bankAccountService().create(bankAccount.value),
  update: () => bankAccountService().update(bankAccount.value),
  getId: saved => saved.id,
  createdMessage: id => t$('jhipsterSampleApplicationVueApp.testRootBankAccount.created', { param: id }).toString(),
  updatedMessage: id => t$('jhipsterSampleApplicationVueApp.testRootBankAccount.updated', { param: id }).toString(),
  onSaved: () => previousState(),
  serverErrors,
  serverErrorProperties: [
    'name',
    'bankNumber',
    'agencyNumber',
    'lastOperationDuration',
    'meanOperationDuration',
    'balance',
    'openingDay',
    'lastOperationDate',
    'active',
    'accountType',
    'attachment',
    'description',
    'user',
  ],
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

defineExpose({
  bankAccountService,
  alertService,
  bankAccount,
  isLoading,
  isSaving,
  save,
  previousState,
  v$,
  currentLanguage,
  dateFormat,
});
</script>
