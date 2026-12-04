<template>
  <div class="d-flex justify-content-center">
    <div class="col-8">
      <div>
        <h2 class="jh-entity-heading" data-cy="authorityDetailsHeading">
          <span>{{ t$('jhipsterSampleApplicationVueApp.adminAuthority.detail.title') }}</span>
        </h2>
        <hr />
        <dl class="row-md jh-entity-details">
          <dt>
            <span>{{ t$('jhipsterSampleApplicationVueApp.adminAuthority.name') }}</span>
          </dt>
          <dd>
            <span>{{ authority.name }}</span>
          </dd>
        </dl>
        <button type="button" @click="previousState()" class="btn btn-info" data-cy="entityDetailsBackButton">
          <font-awesome-icon icon="arrow-left"></font-awesome-icon>&nbsp;<span>{{ t$('entity.action.back') }}</span>
        </button>
        <router-link
          v-if="authority.name"
          :to="{ name: 'AuthorityEdit', params: { authorityId: authority.name } }"
          custom
          v-slot="{ navigate }"
        >
          <button @click="navigate" class="btn btn-primary">
            <font-awesome-icon icon="pencil"></font-awesome-icon>&nbsp;<span>{{ t$('entity.action.edit') }}</span>
          </button>
        </router-link>
        <b-button v-if="authority.name" @click="prepareRemove(authority)" variant="danger" data-cy="entityDeleteButton">
          <font-awesome-icon icon="trash"></font-awesome-icon>&nbsp;<span>{{ t$('entity.action.delete') }}</span>
        </b-button>
      </div>
    </div>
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
</template>

<script setup lang="ts">
import { inject } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRoute, useRouter } from 'vue-router';

import { alertServiceKey, useAlertService } from '@/shared/alert/alert.service';
import { useEntityRemove, useControlledRequest, useEntityLoadError } from '@/composables';
import { type IAuthority } from './authority.model';

import AuthorityService, { authorityServiceKey } from './authority.service';

defineOptions({ name: 'AuthorityDetails' });

const { t: t$ } = useI18n();
const authorityService = inject(authorityServiceKey, () => new AuthorityService());
const alertService = inject(alertServiceKey, () => useAlertService(), true);

const route = useRoute();
const router = useRouter();

const previousState = () => router.go(-1);
const { data: authority } = useControlledRequest((id, { signal }) => authorityService().find(id, { signal }), {
  // The router reuses the component when the id of the route changes.
  params: () => route.params?.authorityId as string | undefined,
  initialData: (): IAuthority => ({}),
  onError: useEntityLoadError(alertService),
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
  onRemoved: () => router.push({ name: 'Authority' }),
});

defineExpose({
  authority,
  previousState,
  prepareRemove,
  removeAuthority,
});
</script>
