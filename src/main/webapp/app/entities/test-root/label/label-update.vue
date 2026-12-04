<template>
  <div class="d-flex justify-content-center">
    <div class="col-8">
      <form name="editForm" novalidate @submit.prevent="save()">
        <h2 id="jhi-label-heading" data-cy="LabelCreateUpdateHeading">
          {{ t$('jhipsterSampleApplicationVueApp.testRootLabel.home.createOrEditLabel') }}
        </h2>
        <div>
          <div class="mb-3" v-if="label.id">
            <label class="form-label" for="id">{{ t$('global.field.id') }}</label>
            <input type="text" class="form-control" id="id" name="id" v-model="label.id" readonly />
          </div>
          <div class="mb-3">
            <label class="form-label" for="label-labelName">{{ t$('jhipsterSampleApplicationVueApp.testRootLabel.labelName') }}</label>
            <input
              type="text"
              class="form-control"
              name="labelName"
              id="label-labelName"
              data-cy="labelName"
              :class="{
                'is-valid': v$.labelName.$dirty && !v$.labelName.$invalid,
                'is-invalid': v$.labelName.$dirty && v$.labelName.$invalid,
                'is-touched': v$.labelName.$dirty,
              }"
              @blur="v$.labelName.$touch()"
              v-model="v$.labelName.$model"
              required
            />
            <div v-if="v$.labelName.$anyDirty && v$.labelName.$invalid">
              <small class="form-text text-danger" v-for="error of v$.labelName.$errors" :key="error.$uid">{{ error.$message }}</small>
            </div>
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

import { alertServiceKey, useAlertService } from '@/shared/alert/alert.service';
import { useControlledRequest, useEntityLoadError, useEntitySave, useEntityValidation } from '@/composables';

import { type ILabel, Label } from './label.model';
import LabelService, { labelServiceKey } from './label.service';

defineOptions({ name: 'LabelUpdate' });

const labelService = inject(labelServiceKey, () => new LabelService());
const alertService = inject(alertServiceKey, () => useAlertService(), true);

const newLabel = (): ILabel => {
  const entity = new Label();
  return entity;
};

const route = useRoute();
const router = useRouter();

const previousState = () => router.go(-1);

const { data: label, isLoading } = useControlledRequest((id, { signal }) => labelService().find(id, { signal }), {
  // The router reuses the component when the id of the route changes, and an update without id is a new entity.
  params: () => route.params?.labelId as string | undefined,
  initialData: newLabel,
  onError: useEntityLoadError(alertService),
});

const { t: t$ } = useI18n();
// The messages of the fields the server refused.
const serverErrors = ref<Record<string, string[]>>({});
const v$ = useEntityValidation(
  label,
  {
    labelName: { required: true, minLength: 3 },
  },
  serverErrors,
);

// The router reuses the component when the id of the route changes: the fields of the other entity are not touched yet,
// nor refused by the server.
watch(
  () => route.params?.labelId,
  () => {
    serverErrors.value = {};
    v$.value.$reset();
  },
);

const { isSaving, save: saveEntity } = useEntitySave({
  alertService,
  isUpdate: () => Boolean(label.value.id),
  create: () => labelService().create(label.value),
  update: () => labelService().update(label.value),
  getId: saved => saved.id,
  createdMessage: id => t$('jhipsterSampleApplicationVueApp.testRootLabel.created', { param: id }).toString(),
  updatedMessage: id => t$('jhipsterSampleApplicationVueApp.testRootLabel.updated', { param: id }).toString(),
  onSaved: () => previousState(),
  serverErrors,
  serverErrorProperties: ['labelName'],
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
  labelService,
  alertService,
  label,
  isLoading,
  isSaving,
  save,
  previousState,
  v$,
});
</script>
