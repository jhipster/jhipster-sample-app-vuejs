import { type Ref, ref } from 'vue';

import { type AxiosError } from 'axios';

import type AlertService from '@/shared/alert/alert.service';
import { getServerProblem, isConstraintViolation } from '@/shared/jhipster/problem-details';

/**
 * The save of the form of an entity: created or updated, with an alert of the saved one.
 */
export const useEntitySave = <T, K>({
  alertService,
  isUpdate,
  create,
  update,
  getId,
  createdMessage,
  updatedMessage,
  onSaved,
  serverErrors,
  serverErrorProperties = [],
}: {
  alertService: AlertService;
  /** Whether the entity of the form exists, to update it, else to create it. */
  isUpdate: () => boolean;
  create: () => Promise<T>;
  update: () => Promise<T>;
  getId: (saved: T) => K;
  createdMessage: (id: K) => string;
  updatedMessage: (id: K) => string;
  onSaved: () => unknown;
  /** The messages of the fields the server refused, by field, for the validation of the form. */
  serverErrors?: Ref<Record<string, string[]>>;
  /** The properties the form shows the messages of the server for, which the alert leaves out. */
  serverErrorProperties?: readonly string[];
}) => {
  const isSaving = ref(false);

  const save = async () => {
    isSaving.value = true;
    // The messages written by a previous save are not of this one. A form clears them before its own validation too, which
    // they make invalid, but the save keeps them right for a caller that does not.
    if (serverErrors) {
      serverErrors.value = {};
    }
    try {
      if (isUpdate()) {
        alertService.showInfo(updatedMessage(getId(await update())));
      } else {
        alertService.showSuccess(createdMessage(getId(await create())));
      }
      await onSaved();
    } catch (error) {
      const { response } = error as AxiosError;
      const problem = getServerProblem(response?.data);
      if (serverErrors && isConstraintViolation(problem)) {
        const errors: Record<string, string[]> = {};
        for (const fieldError of problem.fieldErrors) {
          (errors[fieldError.field] ??= []).push(alertService.getFieldErrorMessage(fieldError));
        }
        serverErrors.value = errors;
      }
      alertService.showHttpError(response, serverErrors ? serverErrorProperties : []);
    } finally {
      isSaving.value = false;
    }
  };

  return { isSaving, save };
};
