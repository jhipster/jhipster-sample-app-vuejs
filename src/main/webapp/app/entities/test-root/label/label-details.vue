<template>
  <div class="d-flex justify-content-center">
    <div class="col-8">
      <div>
        <h2 class="jh-entity-heading" data-cy="labelDetailsHeading">
          <span>{{ t$('jhipsterSampleApplicationVueApp.testRootLabel.detail.title') }}</span>
        </h2>
        <hr />
        <dl class="row-md jh-entity-details">
          <dt>
            <span>{{ t$('global.field.id') }}</span>
          </dt>
          <dd>
            <span>{{ label.id }}</span>
          </dd>
          <dt>
            <span>{{ t$('jhipsterSampleApplicationVueApp.testRootLabel.labelName') }}</span>
          </dt>
          <dd>
            <span>{{ label.labelName }}</span>
          </dd>
        </dl>
        <button type="button" @click="previousState()" class="btn btn-info" data-cy="entityDetailsBackButton">
          <font-awesome-icon icon="arrow-left"></font-awesome-icon>&nbsp;<span>{{ t$('entity.action.back') }}</span>
        </button>
        <router-link v-if="label.id" :to="{ name: 'LabelEdit', params: { labelId: label.id } }" custom v-slot="{ navigate }">
          <button @click="navigate" class="btn btn-primary">
            <font-awesome-icon icon="pencil"></font-awesome-icon>&nbsp;<span>{{ t$('entity.action.edit') }}</span>
          </button>
        </router-link>
        <b-button v-if="label.id" @click="prepareRemove(label)" variant="danger" data-cy="entityDeleteButton">
          <font-awesome-icon icon="trash"></font-awesome-icon>&nbsp;<span>{{ t$('entity.action.delete') }}</span>
        </b-button>
      </div>
    </div>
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
        <button type="button" class="btn btn-danger" id="jhi-confirm-delete-label" data-cy="entityConfirmDeleteButton" @click="removeLabel">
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
import { type ILabel } from './label.model';

import LabelService, { labelServiceKey } from './label.service';

defineOptions({ name: 'LabelDetails' });

const { t: t$ } = useI18n();
const labelService = inject(labelServiceKey, () => new LabelService());
const alertService = inject(alertServiceKey, () => useAlertService(), true);

const route = useRoute();
const router = useRouter();

const previousState = () => router.go(-1);
const { data: label } = useControlledRequest((id, { signal }) => labelService().find(id, { signal }), {
  // The router reuses the component when the id of the route changes.
  params: () => route.params?.labelId as string | undefined,
  initialData: (): ILabel => ({}),
  onError: useEntityLoadError(alertService),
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
  onRemoved: () => router.push({ name: 'Label' }),
});

defineExpose({
  label,
  previousState,
  prepareRemove,
  removeLabel,
});
</script>
