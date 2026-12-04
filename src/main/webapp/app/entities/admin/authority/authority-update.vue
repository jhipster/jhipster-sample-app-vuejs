<template>
  <div class="d-flex justify-content-center">
    <div class="col-8">
      <form name="editForm" novalidate @submit.prevent="save()">
        <h2 id="jhi-authority-heading" data-cy="AuthorityCreateUpdateHeading">
          {{ t$('jhipsterSampleApplicationVueApp.adminAuthority.home.createOrEditLabel') }}
        </h2>
        <div>
          <div class="mb-3">
            <label class="form-label" for="authority-name">{{ t$('jhipsterSampleApplicationVueApp.adminAuthority.name') }}</label>
            <input
              type="text"
              class="form-control"
              name="name"
              id="authority-name"
              data-cy="name"
              :class="{
                'is-valid': v$.name.$dirty && !v$.name.$invalid,
                'is-invalid': v$.name.$dirty && v$.name.$invalid,
                'is-touched': v$.name.$dirty,
              }"
              @blur="v$.name.$touch()"
              v-model="v$.name.$model"
              required
              :readonly="isUpdate"
            />
            <div v-if="v$.name.$anyDirty && v$.name.$invalid">
              <small class="form-text text-danger" v-for="error of v$.name.$errors" :key="error.$uid">{{ error.$message }}</small>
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
import { computed, inject, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRoute, useRouter } from 'vue-router';

import { alertServiceKey, useAlertService } from '@/shared/alert/alert.service';
import { useControlledRequest, useEntityLoadError, useEntitySave, useEntityValidation } from '@/composables';

import { type IAuthority, Authority } from './authority.model';
import AuthorityService, { authorityServiceKey } from './authority.service';

defineOptions({ name: 'AuthorityUpdate' });

const authorityService = inject(authorityServiceKey, () => new AuthorityService());
const alertService = inject(alertServiceKey, () => useAlertService(), true);

const newAuthority = (): IAuthority => {
  const entity = new Authority();
  return entity;
};

const route = useRoute();
const router = useRouter();
// The primary key is given by the user: an entity is updated when the route has it.
const isUpdate = computed(() => Boolean(route.params?.authorityId));

const previousState = () => router.go(-1);

const { data: authority, isLoading } = useControlledRequest((id, { signal }) => authorityService().find(id, { signal }), {
  // The router reuses the component when the id of the route changes, and an update without id is a new entity.
  params: () => route.params?.authorityId as string | undefined,
  initialData: newAuthority,
  onError: useEntityLoadError(alertService),
});

const { t: t$ } = useI18n();
// The messages of the fields the server refused.
const serverErrors = ref<Record<string, string[]>>({});
const v$ = useEntityValidation(
  authority,
  {
    name: { required: true, maxLength: 50 },
  },
  serverErrors,
);

// The router reuses the component when the id of the route changes: the fields of the other entity are not touched yet,
// nor refused by the server.
watch(
  () => route.params?.authorityId,
  () => {
    serverErrors.value = {};
    v$.value.$reset();
  },
);

const { isSaving, save: saveEntity } = useEntitySave({
  alertService,
  isUpdate: () => isUpdate.value,
  create: () => authorityService().create(authority.value),
  update: () => authorityService().update(authority.value),
  getId: saved => saved.name,
  createdMessage: id => t$('jhipsterSampleApplicationVueApp.adminAuthority.created', { param: id }).toString(),
  updatedMessage: id => t$('jhipsterSampleApplicationVueApp.adminAuthority.updated', { param: id }).toString(),
  onSaved: () => previousState(),
  serverErrors,
  serverErrorProperties: ['name'],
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
  authorityService,
  alertService,
  authority,
  isLoading,
  isSaving,
  save,
  previousState,
  v$,
});
</script>
