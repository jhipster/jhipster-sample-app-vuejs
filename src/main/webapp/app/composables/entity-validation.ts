import { type Ref } from 'vue';
import { useI18n } from 'vue-i18n';

import { useVuelidate } from '@vuelidate/core';

import { useValidation } from './validation';

/** The validation rules of a property of the form. */
export type PropertyRules = {
  required?: boolean;
  email?: boolean;
  minLength?: number;
  maxLength?: number;
  integer?: boolean;
  min?: number;
  max?: number;
  /** The pattern of the value, named in the message by the name of the property. */
  pattern?: { regex: RegExp; name: string; login?: boolean };
};

/**
 * The Vuelidate validation of the form of an entity, from the rules of each of its properties, validated at once.
 */
export const useEntityValidation = <T extends object>(
  entity: Ref<T>,
  rules: Record<string, PropertyRules>,
  /** The messages of the fields the server refused, which make them invalid. */
  serverErrors?: Ref<Record<string, string[]>>,
) => {
  const { t: t$ } = useI18n();
  const validations = useValidation();
  const vuelidateRules = ({ required, email, minLength, maxLength, integer, min, max, pattern }: PropertyRules) => ({
    // Vuelidate keeps the errors of the server only for a property with a rule.
    ...(serverErrors ? { server: () => true } : {}),
    ...(required ? { required: validations.required(t$('entity.validation.required').toString()) } : {}),
    ...(email ? { email: validations.email(t$('global.messages.validate.email.invalid').toString()) } : {}),
    ...(minLength === undefined
      ? {}
      : { minLength: validations.minLength(t$('entity.validation.minlength', { min: minLength }).toString(), minLength) }),
    ...(maxLength === undefined
      ? {}
      : { maxLength: validations.maxLength(t$('entity.validation.maxlength', { max: maxLength }).toString(), maxLength) }),
    ...(integer ? { integer: validations.integer(t$('entity.validation.number').toString()) } : {}),
    ...(min === undefined ? {} : { min: validations.minValue(t$('entity.validation.min', { min }).toString(), min) }),
    ...(max === undefined ? {} : { max: validations.maxValue(t$('entity.validation.max', { max }).toString(), max) }),
    ...(pattern
      ? {
          pattern: validations.pattern(
            pattern.login
              ? t$('entity.validation.patternLogin', { pattern: pattern.name }).toString()
              : t$('entity.validation.pattern', { pattern: pattern.name }).toString(),
            pattern.regex,
          ),
        }
      : {}),
  });
  const v$ = useVuelidate(
    Object.fromEntries(Object.entries(rules).map(([property, propertyRules]) => [property, vuelidateRules(propertyRules)])),
    entity,
    serverErrors ? { $externalResults: serverErrors } : {},
  );
  return v$;
};
