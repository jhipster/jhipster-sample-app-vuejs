import { type Mock, beforeEach, describe, expect, it, vi } from 'vitest';
import { defineComponent } from 'vue';

import { mount } from '@vue/test-utils';

import { MESSAGE_ERROR_HEADER_NAME, MESSAGE_PARAM_HEADER_NAME } from '@/shared/jhipster/constants';
import { CONSTRAINT_VIOLATION_TYPE, PROBLEM_WITH_MESSAGE_TYPE } from '@/shared/jhipster/error.constants';

import AlertService, { useAlertService } from './alert.service';

describe('Alert Service test suite', () => {
  let translationStub: Mock;
  let toastStub: Mock;
  let alertService: AlertService;

  beforeEach(() => {
    translationStub = vi.fn();
    toastStub = vi.fn();
    alertService = new AlertService({
      i18n: { t: translationStub },
      toast: {
        create: toastStub,
      },
    });
  });

  it('should show error toast with translation/message', () => {
    const message = 'translatedMessage';

    // WHEN
    alertService.showError(message);

    // THEN
    expect(toastStub).toHaveBeenCalledExactlyOnceWith({
      body: message,
      modelValue: 5000,
      position: 'top-end',
      title: 'Error',
      variant: 'danger',
      solid: true,
    });
  });

  it('should show not reachable toast when http status = 0', () => {
    const translationKey = "error['server.not.reachable']";
    const message = 'Server not reachable';
    const httpErrorResponse = {
      status: 0,
    };
    // GIVEN
    translationStub.mockReturnValueOnce(message);

    // WHEN
    alertService.showHttpError(httpErrorResponse);

    // THEN
    expect(translationStub).toHaveBeenCalledExactlyOnceWith(translationKey);
    expect(toastStub).toHaveBeenCalledExactlyOnceWith({
      body: expect.any(String),
      modelValue: 5000,
      position: 'top-end',
      solid: true,
      title: 'Error',
      variant: 'danger',
    });
  });

  it('should show parameterized error toast when http status = 400 and entity headers', () => {
    const translationKey = 'error.update';
    const message = 'Updation Error';
    const httpErrorResponse = {
      status: 400,
      headers: {
        [MESSAGE_ERROR_HEADER_NAME]: translationKey,
        [MESSAGE_PARAM_HEADER_NAME]: 'dummyEntity',
      },
    };
    // GIVEN
    translationStub.mockImplementation(key => {
      if (key === translationKey) {
        return message;
      }
      if (key === 'global.menu.entities.dummyEntity') {
        return 'DummyEntity';
      }
      throw new Error();
    });

    // WHEN
    alertService.showHttpError(httpErrorResponse);

    // THEN
    expect(translationStub).toHaveBeenCalledTimes(2);
    expect(translationStub).toHaveBeenCalledWith(translationKey, { entityName: 'DummyEntity' });
    expect(translationStub).toHaveBeenCalledWith('global.menu.entities.dummyEntity');
    expect(toastStub).toHaveBeenCalledWith({
      body: expect.any(String),
      modelValue: 5000,
      position: 'top-end',
      solid: true,
      title: 'Error',
      variant: 'danger',
    });
  });

  it('should show error toast with data.message when http status = 400 and entity headers', () => {
    const message = 'Validation error';
    const httpErrorResponse = {
      status: 400,
      headers: {
        [`${MESSAGE_ERROR_HEADER_NAME}400`]: 'error',
        [`${MESSAGE_PARAM_HEADER_NAME}400`]: 'dummyEntity',
      },
      data: {
        type: PROBLEM_WITH_MESSAGE_TYPE,
        message,
      },
    };

    // GIVEN
    translationStub.mockReturnValueOnce('DummyEntity');
    translationStub.mockReturnValueOnce(message);

    // WHEN
    alertService.showHttpError(httpErrorResponse);

    // THEN
    expect(translationStub).toHaveBeenCalledExactlyOnceWith(message);
    expect(toastStub).toHaveBeenCalledExactlyOnceWith({
      body: expect.any(String),
      modelValue: 5000,
      position: 'top-end',
      solid: true,
      title: 'Error',
      variant: 'danger',
    });
  });

  it('should show error toast when http status = 404', () => {
    const translationKey = 'error.http.404';
    const message = 'The page does not exist.';
    const httpErrorResponse = {
      status: 404,
    };

    // GIVEN
    translationStub.mockReturnValueOnce(message);

    // WHEN
    alertService.showHttpError(httpErrorResponse);

    // THEN
    expect(translationStub).toHaveBeenCalledExactlyOnceWith(translationKey);
    expect(toastStub).toHaveBeenCalledExactlyOnceWith({
      body: expect.any(String),
      modelValue: 5000,
      position: 'top-end',
      solid: true,
      title: 'Error',
      variant: 'danger',
    });
  });

  it('should show error toast when http status != 400,404', () => {
    const message = 'Error 500';
    const httpErrorResponse = {
      status: 500,
      data: {
        type: PROBLEM_WITH_MESSAGE_TYPE,
        message,
      },
    };

    // GIVEN
    translationStub.mockReturnValueOnce(message);

    // WHEN
    alertService.showHttpError(httpErrorResponse);

    // THEN
    expect(translationStub).toHaveBeenCalledExactlyOnceWith(message);
    expect(toastStub).toHaveBeenCalledExactlyOnceWith({
      body: expect.any(String),
      modelValue: 5000,
      position: 'top-end',
      solid: true,
      title: 'Error',
      variant: 'danger',
    });
  });

  it('should show error toast when http status != 400,404 without a body', () => {
    // GIVEN
    translationStub.mockReturnValueOnce('Internal server error.');

    // WHEN
    alertService.showHttpError({ status: 500, data: '' });

    // THEN
    expect(translationStub).toHaveBeenCalledExactlyOnceWith('error.http.500');
    expect(toastStub).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ body: 'Internal server error.', variant: 'danger' }));
  });

  it('should not show a toast when http status = 401', () => {
    // WHEN
    alertService.showHttpError({ status: 401 });

    // THEN
    expect(toastStub).not.toHaveBeenCalled();
  });

  it('should show error toast when http status = 400 without a body', () => {
    // WHEN
    alertService.showHttpError({ status: 400, headers: {} });

    // THEN
    expect(toastStub).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ title: 'Error', variant: 'danger' }));
  });

  it('should show the error message of the headers when http status = 400', () => {
    // WHEN
    alertService.showHttpError({ status: 400, headers: { [MESSAGE_ERROR_HEADER_NAME]: 'An error message' } });

    // THEN
    expect(toastStub).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ body: 'An error message', variant: 'danger' }));
  });

  it('should show the error key of the headers when http status = 400', () => {
    // GIVEN
    translationStub.mockReturnValueOnce('An error');

    // WHEN
    alertService.showHttpError({ status: 400, headers: { [MESSAGE_ERROR_HEADER_NAME]: 'error.key' } });

    // THEN
    expect(translationStub).toHaveBeenCalledExactlyOnceWith('error.key');
    expect(toastStub).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ body: 'An error', variant: 'danger' }));
  });

  it('should show an error for each field error when http status = 400', () => {
    // GIVEN
    translationStub.mockImplementation((key: string) => key);
    const translationExistsStub = vi.fn((key: string) => key === 'error.NotNull');
    alertService = new AlertService({ toast: { create: toastStub }, i18n: { t: translationStub, te: translationExistsStub } as any });

    // WHEN
    alertService.showHttpError({
      status: 400,
      headers: {},
      data: {
        type: CONSTRAINT_VIOLATION_TYPE,
        message: 'error.validation',
        fieldErrors: [
          { objectName: 'foo', field: 'name', message: 'must not be null', code: 'NotNull' },
          { objectName: 'foo', field: 'items[2].quantity', message: 'must be greater than or equal to 1', code: 'Min' },
        ],
      },
    });

    // THEN
    expect(toastStub).toHaveBeenCalledTimes(2);
    // The code that has a translation is translated, with the field.
    expect(translationStub).toHaveBeenCalledExactlyOnceWith('error.NotNull', { fieldName: 'name' });
    expect(toastStub).toHaveBeenCalledWith(expect.objectContaining({ body: 'error.NotNull', variant: 'danger' }));
    expect(toastStub).toHaveBeenCalledWith(
      expect.objectContaining({ body: 'items[].quantity: must be greater than or equal to 1', variant: 'danger' }),
    );
  });

  it('should leave out the field errors the form shows', () => {
    alertService.showHttpError(
      {
        status: 400,
        headers: {},
        data: {
          type: CONSTRAINT_VIOLATION_TYPE,
          message: 'error.validation',
          fieldErrors: [
            { objectName: 'foo', field: 'name', message: 'must not be null', code: 'NotNull' },
            { objectName: 'foo', field: 'other', message: 'must not be blank', code: 'NotBlank' },
          ],
        },
      },
      ['name'],
    );

    expect(toastStub).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ body: 'other: must not be blank', variant: 'danger' }));
  });

  it('should show an access denied toast when http status = 403', () => {
    translationStub.mockImplementation((key: string) => key);
    alertService.showHttpError({ status: 403, data: '' });

    expect(toastStub).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ body: 'error.http.403', variant: 'danger' }));
  });

  it('should show the problem of a 403 that has one', () => {
    translationStub.mockImplementation((key: string) => key);
    alertService.showHttpError({ status: 403, data: { type: PROBLEM_WITH_MESSAGE_TYPE, message: 'error.ownerOnly' } });

    expect(toastStub).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ body: 'error.ownerOnly', variant: 'danger' }));
  });

  it('should name a field by its label, the one of a user by the key of the user management', () => {
    const labels: Record<string, string> = { 'jhipsterSampleApplicationVueApp.foo.name': 'Name', 'userManagement.login': 'Login' };
    translationStub.mockImplementation((key: string) => labels[key] ?? key);
    const translationExistsStub = vi.fn((key: string) => key in labels);
    alertService = new AlertService({ toast: { create: toastStub }, i18n: { t: translationStub, te: translationExistsStub } as any });

    alertService.showHttpError({
      status: 400,
      headers: {},
      data: {
        type: CONSTRAINT_VIOLATION_TYPE,
        message: 'error.validation',
        fieldErrors: [
          { objectName: 'foo', field: 'name', message: 'must match', code: 'Pattern' },
          { objectName: 'userManagement', field: 'login', message: 'must match', code: 'Pattern' },
        ],
      },
    });

    expect(toastStub).toHaveBeenCalledWith(expect.objectContaining({ body: 'Name: must match' }));
    expect(toastStub).toHaveBeenCalledWith(expect.objectContaining({ body: 'Login: must match' }));
  });

  it('should need the toasts of BootstrapVue', () => {
    expect(() =>
      mount(
        defineComponent({
          setup() {
            useAlertService();
          },
          render: () => null,
        }),
      ),
    ).toThrow();
  });

  it('should show a success toast', () => {
    // WHEN
    alertService.showSuccess('Saved');

    // THEN
    expect(toastStub).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ body: 'Saved', title: 'Success', variant: 'success' }));
  });
});
