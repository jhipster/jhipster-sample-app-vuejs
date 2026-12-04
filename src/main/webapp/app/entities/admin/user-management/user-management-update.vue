<template>
  <div class="d-flex justify-content-center">
    <div class="col-8">
      <form name="editForm" novalidate @submit.prevent="save()">
        <h2 id="jhi-user-management-heading" data-cy="UserManagementCreateUpdateHeading">
          {{ t$('userManagement.home.createOrEditLabel') }}
        </h2>
        <div>
          <div class="mb-3">
            <label class="form-label" for="user-management-login">{{ t$('userManagement.login') }}</label>
            <input
              type="text"
              class="form-control"
              name="login"
              id="user-management-login"
              data-cy="login"
              :class="{
                'is-valid': v$.login.$dirty && !v$.login.$invalid,
                'is-invalid': v$.login.$dirty && v$.login.$invalid,
                'is-touched': v$.login.$dirty,
              }"
              @blur="v$.login.$touch()"
              v-model="v$.login.$model"
              required
            />
            <div v-if="v$.login.$anyDirty && v$.login.$invalid">
              <small class="form-text text-danger" v-for="error of v$.login.$errors" :key="error.$uid">{{ error.$message }}</small>
            </div>
          </div>
          <div class="mb-3">
            <label class="form-label" for="user-management-firstName">{{ t$('userManagement.firstName') }}</label>
            <input
              type="text"
              class="form-control"
              name="firstName"
              id="user-management-firstName"
              data-cy="firstName"
              :class="{
                'is-valid': v$.firstName.$dirty && !v$.firstName.$invalid,
                'is-invalid': v$.firstName.$dirty && v$.firstName.$invalid,
                'is-touched': v$.firstName.$dirty,
              }"
              @blur="v$.firstName.$touch()"
              v-model="v$.firstName.$model"
            />
            <div v-if="v$.firstName.$anyDirty && v$.firstName.$invalid">
              <small class="form-text text-danger" v-for="error of v$.firstName.$errors" :key="error.$uid">{{ error.$message }}</small>
            </div>
          </div>
          <div class="mb-3">
            <label class="form-label" for="user-management-lastName">{{ t$('userManagement.lastName') }}</label>
            <input
              type="text"
              class="form-control"
              name="lastName"
              id="user-management-lastName"
              data-cy="lastName"
              :class="{
                'is-valid': v$.lastName.$dirty && !v$.lastName.$invalid,
                'is-invalid': v$.lastName.$dirty && v$.lastName.$invalid,
                'is-touched': v$.lastName.$dirty,
              }"
              @blur="v$.lastName.$touch()"
              v-model="v$.lastName.$model"
            />
            <div v-if="v$.lastName.$anyDirty && v$.lastName.$invalid">
              <small class="form-text text-danger" v-for="error of v$.lastName.$errors" :key="error.$uid">{{ error.$message }}</small>
            </div>
          </div>
          <div class="mb-3">
            <label class="form-label" for="user-management-email">{{ t$('userManagement.email') }}</label>
            <input
              type="text"
              class="form-control"
              name="email"
              id="user-management-email"
              data-cy="email"
              :class="{
                'is-valid': v$.email.$dirty && !v$.email.$invalid,
                'is-invalid': v$.email.$dirty && v$.email.$invalid,
                'is-touched': v$.email.$dirty,
              }"
              @blur="v$.email.$touch()"
              v-model="v$.email.$model"
              required
            />
            <div v-if="v$.email.$anyDirty && v$.email.$invalid">
              <small class="form-text text-danger" v-for="error of v$.email.$errors" :key="error.$uid">{{ error.$message }}</small>
            </div>
          </div>
          <div class="mb-3 form-check">
            <input
              type="checkbox"
              class="form-check-input"
              name="activated"
              id="user-management-activated"
              data-cy="activated"
              :class="{
                'is-valid': v$.activated.$dirty && !v$.activated.$invalid,
                'is-invalid': v$.activated.$dirty && v$.activated.$invalid,
                'is-touched': v$.activated.$dirty,
              }"
              @blur="v$.activated.$touch()"
              v-model="v$.activated.$model"
            />
            <label class="form-check-label" for="user-management-activated">{{ t$('userManagement.activated') }}</label>
            <div v-if="v$.activated.$anyDirty && v$.activated.$invalid">
              <small class="form-text text-danger" v-for="error of v$.activated.$errors" :key="error.$uid">{{ error.$message }}</small>
            </div>
          </div>
          <div class="mb-3">
            <label class="form-label" for="user-management-langKey">{{ t$('userManagement.langKey') }}</label>
            <select class="form-select" name="langKey" v-model="v$.langKey.$model" id="user-management-langKey" data-cy="langKey">
              <option v-for="value of langKeyValues" :key="value" :value="value">{{ value }}</option>
            </select>
            <div v-if="v$.langKey.$anyDirty && v$.langKey.$invalid">
              <small class="form-text text-danger" v-for="error of v$.langKey.$errors" :key="error.$uid">{{ error.$message }}</small>
            </div>
          </div>
          <div class="mb-3">
            <label class="form-label" for="user-management-authorities">{{ t$('userManagement.profiles') }}</label>
            <select
              class="form-select"
              id="user-management-authorities"
              data-cy="authority"
              multiple
              name="authority"
              v-if="userManagement.authorities !== undefined"
              @blur="v$.authorities.$touch()"
              v-model="userManagement.authorities"
            >
              <option :value="AuthorityOption.name" v-for="AuthorityOption in authorities" :key="AuthorityOption.name">
                {{ AuthorityOption.name }}
              </option>
            </select>
          </div>
          <div v-if="v$.authorities.$anyDirty && v$.authorities.$invalid">
            <small class="form-text text-danger" v-for="error of v$.authorities.$errors" :key="error.$uid">{{ error.$message }}</small>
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
import { useControlledRequest, useEntityOptions, useEntityLoadError, useEntitySave, useEntityValidation } from '@/composables';

import AuthorityService, { authorityServiceKey } from '@/entities/admin/authority/authority.service';
import { type IUserManagement, UserManagement } from './user-management.model';
import UserManagementService, { userManagementServiceKey } from './user-management.service';
import languages from '@/config/languages';

defineOptions({ name: 'UserManagementUpdate' });

const userManagementService = inject(userManagementServiceKey, () => new UserManagementService());
const alertService = inject(alertServiceKey, () => useAlertService(), true);
const showLoadError = (error: unknown) => alertService.showHttpError((error as AxiosError).response);

const newUserManagement = (): IUserManagement => {
  const entity = new UserManagement();
  entity.authorities = [];
  return entity;
};

const authorityService = inject(authorityServiceKey, () => new AuthorityService());

const authorities = useEntityOptions(options => authorityService().retrieve(options), showLoadError);
const langKeyValues: string[] = Object.keys(languages());

const route = useRoute();
const router = useRouter();

const previousState = () => router.go(-1);

const { data: userManagement, isLoading } = useControlledRequest(
  // The server gives null for a collection without values, the select of the collection edits an array.
  async (id, { signal }) => {
    const entity = await userManagementService().find(id, { signal });
    return {
      ...entity,
      authorities: entity.authorities ?? [],
    };
  },
  {
    // The router reuses the component when the id of the route changes, and an update without id is a new entity.
    params: () => route.params?.userManagementId as string | undefined,
    initialData: newUserManagement,
    onError: useEntityLoadError(alertService),
  },
);

const { t: t$ } = useI18n();
// The messages of the fields the server refused.
const serverErrors = ref<Record<string, string[]>>({});
const v$ = useEntityValidation(
  userManagement,
  {
    login: {
      required: true,
      maxLength: 50,
      pattern: {
        regex: new RegExp('^[a-zA-Z0-9!$&*+=?^_`{|}~.-]+@[a-zA-Z0-9-]+(?:\\.[a-zA-Z0-9-]+)*$|^[_.@A-Za-z0-9-]+$'),
        name: 'Login',
        login: true,
      },
    },
    firstName: { maxLength: 50 },
    lastName: { maxLength: 50 },
    email: { required: true, email: true, minLength: 5, maxLength: 191 },
    activated: {},
    langKey: { minLength: 2, maxLength: 10 },
    authorities: {},
  },
  serverErrors,
);

// The router reuses the component when the id of the route changes: the fields of the other entity are not touched yet,
// nor refused by the server.
watch(
  () => route.params?.userManagementId,
  () => {
    serverErrors.value = {};
    v$.value.$reset();
  },
);

const { isSaving, save: saveEntity } = useEntitySave({
  alertService,
  isUpdate: () => Boolean(userManagement.value.id),
  create: () => userManagementService().create(userManagement.value),
  update: () => userManagementService().update(userManagement.value),
  getId: saved => saved.login,
  createdMessage: id => t$('userManagement.created', { param: id }).toString(),
  updatedMessage: id => t$('userManagement.updated', { param: id }).toString(),
  onSaved: () => previousState(),
  serverErrors,
  serverErrorProperties: ['login', 'firstName', 'lastName', 'email', 'activated', 'langKey', 'authorities'],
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
  userManagementService,
  alertService,
  userManagement,
  isLoading,
  isSaving,
  save,
  previousState,
  v$,
});
</script>
