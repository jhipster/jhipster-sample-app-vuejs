import { describe, expect, it } from 'vitest';

import { type ValidationRuleWithParams } from '@vuelidate/core';

import { useValidation } from './validation';

describe('useValidation', () => {
  const validations = useValidation();

  it.each([
    ['required', validations.required('message'), '', 'value'],
    ['decimal', validations.decimal('message'), 'a', '1.5'],
    ['email', validations.email('message'), 'a', 'jhi@pster.net'],
    ['integer', validations.integer('message'), '1.5', '1'],
    ['sameAs', validations.sameAs('message', 'value'), 'other', 'value'],
    ['minLength', validations.minLength('message', 2), 'a', 'ab'],
    ['maxLength', validations.maxLength('message', 1), 'ab', 'a'],
    ['minValue', validations.minValue('message', 2), 1, 2],
    ['maxValue', validations.maxValue('message', 1), 2, 1],
    ['pattern', validations.pattern('message', /^a+$/), 'b', 'aa'],
  ])('should validate %s with its message', (_name, validator: ValidationRuleWithParams, invalid, valid) => {
    expect(validator.$message).toBe('message');
    expect(validator.$validator(invalid, {}, {})).toBe(false);
    expect(validator.$validator(valid, {}, {})).toBe(true);
  });
});
