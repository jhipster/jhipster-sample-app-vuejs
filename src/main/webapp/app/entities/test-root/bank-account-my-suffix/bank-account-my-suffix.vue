<template>
  <div>
    <h2 id="page-heading" data-cy="BankAccountHeading">
      <span id="bank-account-my-suffix">{{ t$('jhipsterSampleApplicationVueApp.testRootBankAccount.home.title') }}</span>
      <div class="d-flex justify-content-end">
        <button class="btn btn-info me-2" @click="reload" :disabled="isFetching">
          <font-awesome-icon icon="arrows-rotate" :spin="isFetching"></font-awesome-icon>
          <span>{{ t$('jhipsterSampleApplicationVueApp.testRootBankAccount.home.refreshListLabel') }}</span>
        </button>
        <router-link :to="{ name: 'BankAccountMySuffixCreate' }" custom v-slot="{ navigate }">
          <button @click="navigate" id="jh-create-entity" data-cy="entityCreateButton" class="btn btn-primary">
            <font-awesome-icon icon="plus"></font-awesome-icon>
            <span>{{ t$('jhipsterSampleApplicationVueApp.testRootBankAccount.home.createLabel') }}</span>
          </button>
        </router-link>
      </div>
    </h2>
    <div class="alert alert-warning" v-if="!isFetching && bankAccounts?.length === 0">
      <span>{{ t$('jhipsterSampleApplicationVueApp.testRootBankAccount.home.notFound') }}</span>
    </div>
    <div class="table-responsive" v-if="bankAccounts?.length > 0">
      <table class="table table-striped" aria-describedby="page-heading">
        <thead>
          <tr>
            <th scope="col">
              <span>{{ t$('global.field.id') }}</span>
            </th>
            <th scope="col">
              <span>{{ t$('jhipsterSampleApplicationVueApp.testRootBankAccount.name') }}</span>
            </th>
            <th scope="col">
              <span>{{ t$('jhipsterSampleApplicationVueApp.testRootBankAccount.bankNumber') }}</span>
            </th>
            <th scope="col">
              <span>{{ t$('jhipsterSampleApplicationVueApp.testRootBankAccount.agencyNumber') }}</span>
            </th>
            <th scope="col">
              <span>{{ t$('jhipsterSampleApplicationVueApp.testRootBankAccount.lastOperationDuration') }}</span>
            </th>
            <th scope="col">
              <span>{{ t$('jhipsterSampleApplicationVueApp.testRootBankAccount.meanOperationDuration') }}</span>
            </th>
            <th scope="col">
              <span>{{ t$('jhipsterSampleApplicationVueApp.testRootBankAccount.balance') }}</span>
            </th>
            <th scope="col">
              <span>{{ t$('jhipsterSampleApplicationVueApp.testRootBankAccount.openingDay') }}</span>
            </th>
            <th scope="col">
              <span>{{ t$('jhipsterSampleApplicationVueApp.testRootBankAccount.lastOperationDate') }}</span>
            </th>
            <th scope="col">
              <span>{{ t$('jhipsterSampleApplicationVueApp.testRootBankAccount.active') }}</span>
            </th>
            <th scope="col">
              <span>{{ t$('jhipsterSampleApplicationVueApp.testRootBankAccount.accountType') }}</span>
            </th>
            <th scope="col">
              <span>{{ t$('jhipsterSampleApplicationVueApp.testRootBankAccount.attachment') }}</span>
            </th>
            <th scope="col">
              <span>{{ t$('jhipsterSampleApplicationVueApp.testRootBankAccount.description') }}</span>
            </th>
            <th scope="col">
              <span>{{ t$('jhipsterSampleApplicationVueApp.testRootBankAccount.user') }}</span>
            </th>
            <th scope="col"></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="bankAccount in bankAccounts" :key="bankAccount.id" data-cy="entityTable">
            <td>
              <router-link :to="{ name: 'BankAccountMySuffixView', params: { bankAccountId: bankAccount.id } }">{{
                bankAccount.id
              }}</router-link>
            </td>
            <td>{{ bankAccount.name }}</td>
            <td>{{ bankAccount.bankNumber }}</td>
            <td>{{ bankAccount.agencyNumber }}</td>
            <td>{{ bankAccount.lastOperationDuration }}</td>
            <td>{{ bankAccount.meanOperationDuration }}</td>
            <td>{{ bankAccount.balance }}</td>
            <td>{{ bankAccount.openingDay }}</td>
            <td>{{ dateFormat.formatDateShort(bankAccount.lastOperationDate) || '' }}</td>
            <td>{{ bankAccount.active }}</td>
            <td>{{ t$('jhipsterSampleApplicationVueApp.BankAccountType.' + bankAccount.accountType) }}</td>
            <td>
              <a v-if="bankAccount.attachment" @click="dataUtils.openFile(bankAccount.attachmentContentType, bankAccount.attachment)">{{
                t$('entity.action.open')
              }}</a>
              <span v-if="bankAccount.attachment"
                >{{ bankAccount.attachmentContentType }}, {{ dataUtils.byteSize(bankAccount.attachment) }}</span
              >
            </td>
            <td>{{ bankAccount.description }}</td>
            <td>
              {{ bankAccount.user ? bankAccount.user.login : '' }}
            </td>
            <td class="text-end">
              <div class="btn-group">
                <router-link
                  :to="{ name: 'BankAccountMySuffixView', params: { bankAccountId: bankAccount.id } }"
                  custom
                  v-slot="{ navigate }"
                >
                  <button @click="navigate" class="btn btn-info btn-sm details" data-cy="entityDetailsButton">
                    <font-awesome-icon icon="eye"></font-awesome-icon>
                    <span class="d-none d-md-inline">{{ t$('entity.action.view') }}</span>
                  </button>
                </router-link>
                <router-link
                  :to="{ name: 'BankAccountMySuffixEdit', params: { bankAccountId: bankAccount.id } }"
                  custom
                  v-slot="{ navigate }"
                >
                  <button @click="navigate" class="btn btn-primary btn-sm edit" data-cy="entityEditButton">
                    <font-awesome-icon icon="pencil"></font-awesome-icon>
                    <span class="d-none d-md-inline">{{ t$('entity.action.edit') }}</span>
                  </button>
                </router-link>
                <b-button @click="prepareRemove(bankAccount)" variant="danger" size="sm" data-cy="entityDeleteButton">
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
        <span data-cy="bankAccountDeleteDialogHeading">{{ t$('entity.delete.title') }}</span>
      </template>
      <p id="jhi-delete-bankAccount-heading">
        {{ t$('jhipsterSampleApplicationVueApp.testRootBankAccount.delete.question', { id: removeId }) }}
      </p>
      <template #footer>
        <div>
          <button type="button" class="btn btn-secondary" @click="closeDialog()">
            <font-awesome-icon icon="ban"></font-awesome-icon>&nbsp;<span>{{ t$('entity.action.cancel') }}</span>
          </button>
          <button
            type="button"
            class="btn btn-danger"
            id="jhi-confirm-delete-bankAccount"
            data-cy="entityConfirmDeleteButton"
            @click="removeBankAccountMySuffix"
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
import useDataUtils from '@/composables/data-utils';
import { type IBankAccountMySuffix } from './bank-account-my-suffix.model';

import BankAccountMySuffixService, { bankAccountServiceKey } from './bank-account-my-suffix.service';

defineOptions({ name: 'BankAccountMySuffix' });

const { t: t$ } = useI18n();
const dateFormat = useDateFormat();
const dataUtils = useDataUtils();
const bankAccountService = inject(bankAccountServiceKey, () => new BankAccountMySuffixService());
const alertService = inject(alertServiceKey, () => useAlertService(), true);

const {
  items: bankAccounts,
  isFetching,
  reload,
} = useEntityList({
  retrieve: query => bankAccountService().retrieve(query),
  onError: error => alertService.showHttpError((error as AxiosError).response),
});

const {
  removeId,
  removeEntity,
  prepareRemove,
  closeDialog,
  confirmRemove: removeBankAccountMySuffix,
} = useEntityRemove({
  alertService,
  getId: (instance: IBankAccountMySuffix) => instance.id!,
  remove: id => bankAccountService().delete(id),
  removedMessage: id => t$('jhipsterSampleApplicationVueApp.testRootBankAccount.deleted', { param: id }).toString(),
  onRemoved: () => reload(),
});

defineExpose({
  bankAccounts,
  prepareRemove,
  removeBankAccountMySuffix,
});
</script>
