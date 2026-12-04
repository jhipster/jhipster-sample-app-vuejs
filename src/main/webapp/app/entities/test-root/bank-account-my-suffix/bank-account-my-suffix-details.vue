<template>
  <div class="d-flex justify-content-center">
    <div class="col-8">
      <div>
        <h2 class="jh-entity-heading" data-cy="bankAccountDetailsHeading">
          <span>{{ t$('jhipsterSampleApplicationVueApp.testRootBankAccount.detail.title') }}</span>
        </h2>
        <hr />
        <dl class="row-md jh-entity-details">
          <dt>
            <span>{{ t$('global.field.id') }}</span>
          </dt>
          <dd>
            <span>{{ bankAccount.id }}</span>
          </dd>
          <dt>
            <span>{{ t$('jhipsterSampleApplicationVueApp.testRootBankAccount.name') }}</span>
          </dt>
          <dd>
            <span>{{ bankAccount.name }}</span>
          </dd>
          <dt>
            <span>{{ t$('jhipsterSampleApplicationVueApp.testRootBankAccount.bankNumber') }}</span>
          </dt>
          <dd>
            <span>{{ bankAccount.bankNumber }}</span>
          </dd>
          <dt>
            <span>{{ t$('jhipsterSampleApplicationVueApp.testRootBankAccount.agencyNumber') }}</span>
          </dt>
          <dd>
            <span>{{ bankAccount.agencyNumber }}</span>
          </dd>
          <dt>
            <span>{{ t$('jhipsterSampleApplicationVueApp.testRootBankAccount.lastOperationDuration') }}</span>
          </dt>
          <dd>
            <span>{{ bankAccount.lastOperationDuration }}</span>
          </dd>
          <dt>
            <span>{{ t$('jhipsterSampleApplicationVueApp.testRootBankAccount.meanOperationDuration') }}</span>
          </dt>
          <dd>
            <span>{{ bankAccount.meanOperationDuration }}</span>
          </dd>
          <dt>
            <span>{{ t$('jhipsterSampleApplicationVueApp.testRootBankAccount.balance') }}</span>
          </dt>
          <dd>
            <span>{{ bankAccount.balance }}</span>
          </dd>
          <dt>
            <span>{{ t$('jhipsterSampleApplicationVueApp.testRootBankAccount.openingDay') }}</span>
          </dt>
          <dd>
            <span>{{ bankAccount.openingDay }}</span>
          </dd>
          <dt>
            <span>{{ t$('jhipsterSampleApplicationVueApp.testRootBankAccount.lastOperationDate') }}</span>
          </dt>
          <dd>
            <span v-if="bankAccount.lastOperationDate">{{ dateFormat.formatDateLong(bankAccount.lastOperationDate) }}</span>
          </dd>
          <dt>
            <span>{{ t$('jhipsterSampleApplicationVueApp.testRootBankAccount.active') }}</span>
          </dt>
          <dd>
            <span>{{ bankAccount.active }}</span>
          </dd>
          <dt>
            <span>{{ t$('jhipsterSampleApplicationVueApp.testRootBankAccount.accountType') }}</span>
          </dt>
          <dd>
            <span>{{ t$('jhipsterSampleApplicationVueApp.BankAccountType.' + bankAccount.accountType) }}</span>
          </dd>
          <dt>
            <span>{{ t$('jhipsterSampleApplicationVueApp.testRootBankAccount.attachment') }}</span>
          </dt>
          <dd>
            <div v-if="bankAccount.attachment">
              <a @click="dataUtils.openFile(bankAccount.attachmentContentType, bankAccount.attachment)">{{ t$('entity.action.open') }}</a>
              {{ bankAccount.attachmentContentType }}, {{ dataUtils.byteSize(bankAccount.attachment) }}
            </div>
          </dd>
          <dt>
            <span>{{ t$('jhipsterSampleApplicationVueApp.testRootBankAccount.description') }}</span>
          </dt>
          <dd>
            <span>{{ bankAccount.description }}</span>
          </dd>
          <dt>
            <span>{{ t$('jhipsterSampleApplicationVueApp.testRootBankAccount.user') }}</span>
          </dt>
          <dd>
            {{ bankAccount.user ? bankAccount.user.login : '' }}
          </dd>
        </dl>
        <button type="button" @click="previousState()" class="btn btn-info" data-cy="entityDetailsBackButton">
          <font-awesome-icon icon="arrow-left"></font-awesome-icon>&nbsp;<span>{{ t$('entity.action.back') }}</span>
        </button>
        <router-link
          v-if="bankAccount.id"
          :to="{ name: 'BankAccountMySuffixEdit', params: { bankAccountId: bankAccount.id } }"
          custom
          v-slot="{ navigate }"
        >
          <button @click="navigate" class="btn btn-primary">
            <font-awesome-icon icon="pencil"></font-awesome-icon>&nbsp;<span>{{ t$('entity.action.edit') }}</span>
          </button>
        </router-link>
        <b-button v-if="bankAccount.id" @click="prepareRemove(bankAccount)" variant="danger" data-cy="entityDeleteButton">
          <font-awesome-icon icon="trash"></font-awesome-icon>&nbsp;<span>{{ t$('entity.action.delete') }}</span>
        </b-button>
      </div>
    </div>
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
</template>

<script setup lang="ts">
import { inject } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRoute, useRouter } from 'vue-router';

import { alertServiceKey, useAlertService } from '@/shared/alert/alert.service';
import { useDateFormat, useEntityRemove, useControlledRequest, useEntityLoadError } from '@/composables';
import useDataUtils from '@/composables/data-utils';
import { type IBankAccountMySuffix } from './bank-account-my-suffix.model';

import BankAccountMySuffixService, { bankAccountServiceKey } from './bank-account-my-suffix.service';

defineOptions({ name: 'BankAccountMySuffixDetails' });

const { t: t$ } = useI18n();
const dateFormat = useDateFormat();
const bankAccountService = inject(bankAccountServiceKey, () => new BankAccountMySuffixService());
const alertService = inject(alertServiceKey, () => useAlertService(), true);

const dataUtils = useDataUtils();

const route = useRoute();
const router = useRouter();

const previousState = () => router.go(-1);
const { data: bankAccount } = useControlledRequest((id, { signal }) => bankAccountService().find(id, { signal }), {
  // The router reuses the component when the id of the route changes.
  params: () => route.params?.bankAccountId as string | undefined,
  initialData: (): IBankAccountMySuffix => ({}),
  onError: useEntityLoadError(alertService),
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
  onRemoved: () => router.push({ name: 'BankAccountMySuffix' }),
});

defineExpose({
  bankAccount,
  previousState,
  prepareRemove,
  removeBankAccountMySuffix,
});
</script>
