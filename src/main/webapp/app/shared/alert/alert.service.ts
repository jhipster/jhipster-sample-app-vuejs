import { type InjectionKey } from 'vue';
import { type Composer, useI18n } from 'vue-i18n';

import { type BToastProps, useToast } from 'bootstrap-vue-next';

import { getMessageFromHeaders } from '@/shared/jhipster/headers';
import { type FieldErrorVM, getServerProblem, isConstraintViolation } from '@/shared/jhipster/problem-details';

export const useAlertService = () => {
  // Throws without the plugin of BootstrapVue.
  const toast = useToast();
  const i18n = useI18n();
  return new AlertService({
    toast,
    i18n,
  });
};

export default class AlertService {
  private readonly toast: Pick<ReturnType<typeof useToast>, 'create'>;
  private readonly i18n: Pick<Composer, 't'> & Partial<Pick<Composer, 'te'>>;

  constructor({
    toast,
    i18n,
  }: {
    toast: Pick<ReturnType<typeof useToast>, 'create'>;
    i18n: Pick<Composer, 't'> & Partial<Pick<Composer, 'te'>>;
  }) {
    this.toast = toast;
    this.i18n = i18n;
  }

  showInfo(toastMessage: string, props: BToastProps = {}) {
    this.toast.create({
      modelValue: 5000,
      position: 'top-end',
      title: 'Info',
      variant: 'info',
      solid: true,
      body: toastMessage,
      ...props,
    });
  }

  showSuccess(toastMessage: string) {
    this.showInfo(toastMessage, {
      title: 'Success',
      variant: 'success',
    });
  }

  showError(toastMessage: string) {
    this.showInfo(toastMessage, {
      title: 'Error',
      variant: 'danger',
    });
  }

  /**
   * The alert of an error of the server, the errors of the given fields left out: the form shows them next to the fields.
   */
  showHttpError(response?: { data?: unknown; status?: number; headers?: Record<string, unknown> }, shownFields: readonly string[] = []) {
    // Without a response, the server was not reached.
    const { data: body, status = 0, headers } = response ?? {};
    // The body of an error of the server, a problem detail, else nothing to read.
    const problem = getServerProblem(body);
    let errorMessage: string | null = null;
    switch (status) {
      case 401:
        // The login is asked for again.
        return;

      case 0:
        // The key has dots of its own.
        errorMessage = this.i18n.t("error['server.not.reachable']").toString();
        break;

      // The security of the server denies the access without a body, a resource may tell why in a problem.
      case 403:
        errorMessage = this.i18n.t(problem?.message ?? 'error.http.403').toString();
        break;

      case 400: {
        if (isConstraintViolation(problem) && problem.fieldErrors.length > 0) {
          for (const fieldError of problem.fieldErrors.filter(({ field }) => !shownFields.includes(field))) {
            this.showError(this.getFieldErrorMessage(fieldError));
          }
          return;
        }
        const message = getMessageFromHeaders(headers!);
        if (message.errorKey && message.param) {
          errorMessage = this.i18n.t(message.errorKey, { entityName: this.i18n.t(`global.menu.entities.${message.param}`) }).toString();
        } else if (message.errorKey) {
          errorMessage = this.i18n.t(message.errorKey).toString();
        } else if (message.errorMessage) {
          errorMessage = message.errorMessage;
        } else if (problem?.message) {
          errorMessage = this.i18n.t(problem.message).toString();
        }
        break;
      }

      case 404:
        errorMessage = this.i18n.t('error.http.404').toString();
        break;

      default:
        errorMessage = this.i18n.t(problem?.message ?? 'error.http.500').toString();
    }
    this.showError(errorMessage!);
  }

  /**
   * What is wrong with a field, named by its label: the translation of the code of its constraint when there is one, else the
   * message of the server.
   */
  getFieldErrorMessage({ objectName, field, message, code }: FieldErrorVM): string {
    // convert 'something[14].other[4].id' to 'something[].other[].id' so translations can be written to it
    const convertedField = field.replaceAll(/\[\d*\]/g, '[]');
    // The keys of the users are not prefixed by the application.
    const labelKey = `${objectName === 'userManagement' ? 'userManagement' : `jhipsterSampleApplicationVueApp.${objectName}`}.${convertedField}`;
    const fieldName = this.i18n.te?.(labelKey) ? this.i18n.t(labelKey).toString() : convertedField;
    const key = `error.${code}`;
    if (code && this.i18n.te?.(key)) {
      return this.i18n.t(key, { fieldName }).toString();
    }
    return `${fieldName}: ${message}`;
  }
}

export const alertServiceKey: InjectionKey<AlertService> = Symbol.for('jhipster:alertService');
