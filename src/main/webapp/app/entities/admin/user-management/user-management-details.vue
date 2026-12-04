<template>
  <div class="d-flex justify-content-center">
    <div class="col-8">
      <div>
        <h2 class="jh-entity-heading" data-cy="userManagementDetailsHeading">
          <span>{{ t$('userManagement.detail.title') }}</span>
        </h2>
        <hr />
        <dl class="row-md jh-entity-details">
          <dt>
            <span>{{ t$('userManagement.login') }}</span>
          </dt>
          <dd>
            <span>{{ userManagement.login }}</span>
          </dd>
          <dt>
            <span>{{ t$('userManagement.firstName') }}</span>
          </dt>
          <dd>
            <span>{{ userManagement.firstName }}</span>
          </dd>
          <dt>
            <span>{{ t$('userManagement.lastName') }}</span>
          </dt>
          <dd>
            <span>{{ userManagement.lastName }}</span>
          </dd>
          <dt>
            <span>{{ t$('userManagement.email') }}</span>
          </dt>
          <dd>
            <span>{{ userManagement.email }}</span>
          </dd>
          <dt>
            <span>{{ t$('userManagement.activated') }}</span>
          </dt>
          <dd>
            <span>{{ userManagement.activated }}</span>
          </dd>
          <dt>
            <span>{{ t$('userManagement.langKey') }}</span>
          </dt>
          <dd>
            <span>{{ userManagement.langKey }}</span>
          </dd>
          <dt>
            <span>{{ t$('userManagement.createdDate') }}</span>
          </dt>
          <dd>
            <span v-if="userManagement.createdDate">{{ dateFormat.formatDateLong(userManagement.createdDate) }}</span>
          </dd>
          <dt>
            <span>{{ t$('userManagement.lastModifiedBy') }}</span>
          </dt>
          <dd>
            <span>{{ userManagement.lastModifiedBy }}</span>
          </dd>
          <dt>
            <span>{{ t$('userManagement.lastModifiedDate') }}</span>
          </dt>
          <dd>
            <span v-if="userManagement.lastModifiedDate">{{ dateFormat.formatDateLong(userManagement.lastModifiedDate) }}</span>
          </dd>
          <dt>
            <span>{{ t$('userManagement.profiles') }}</span>
          </dt>
          <dd>
            <ul class="list-unstyled">
              <li v-for="authority in userManagement.authorities" :key="authority">
                <span class="badge bg-info">{{ authority }}</span>
              </li>
            </ul>
          </dd>
        </dl>
        <button type="button" @click="previousState()" class="btn btn-info" data-cy="entityDetailsBackButton">
          <font-awesome-icon icon="arrow-left"></font-awesome-icon>&nbsp;<span>{{ t$('entity.action.back') }}</span>
        </button>
        <router-link
          v-if="userManagement.login"
          :to="{ name: 'UserManagementEdit', params: { userManagementId: userManagement.login } }"
          custom
          v-slot="{ navigate }"
        >
          <button @click="navigate" class="btn btn-primary">
            <font-awesome-icon icon="pencil"></font-awesome-icon>&nbsp;<span>{{ t$('entity.action.edit') }}</span>
          </button>
        </router-link>
        <b-button
          v-if="userManagement.login"
          @click="prepareRemove(userManagement)"
          variant="danger"
          :disabled="username === userManagement.login"
          data-cy="entityDeleteButton"
        >
          <font-awesome-icon icon="trash"></font-awesome-icon>&nbsp;<span>{{ t$('entity.action.delete') }}</span>
        </b-button>
      </div>
    </div>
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
</template>

<script setup lang="ts">
import { inject } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRoute, useRouter } from 'vue-router';

import { alertServiceKey, useAlertService } from '@/shared/alert/alert.service';
import { useDateFormat, useEntityRemove, useControlledRequest, useEntityLoadError, useCurrentAccount } from '@/composables';
import { type IUserManagement } from './user-management.model';

import UserManagementService, { userManagementServiceKey } from './user-management.service';

defineOptions({ name: 'UserManagementDetails' });

const { t: t$ } = useI18n();
const dateFormat = useDateFormat();
const userManagementService = inject(userManagementServiceKey, () => new UserManagementService());
const alertService = inject(alertServiceKey, () => useAlertService(), true);
const { username } = useCurrentAccount();

const route = useRoute();
const router = useRouter();

const previousState = () => router.go(-1);
const { data: userManagement } = useControlledRequest((id, { signal }) => userManagementService().find(id, { signal }), {
  // The router reuses the component when the id of the route changes.
  params: () => route.params?.userManagementId as string | undefined,
  initialData: (): IUserManagement => ({}),
  onError: useEntityLoadError(alertService),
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
  onRemoved: () => router.push({ name: 'UserManagement' }),
});

defineExpose({
  userManagement,
  previousState,
  prepareRemove,
  removeUserManagement,
});
</script>
