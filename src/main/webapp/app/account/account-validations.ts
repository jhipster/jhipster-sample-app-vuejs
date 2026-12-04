import { email, helpers, maxLength, minLength, required } from '@vuelidate/validators';

/** The rules of the fields of the account, from the fields of the user. */
export const accountValidations = {
  login: {
    required,
    maxLength: maxLength(50),
    pattern: helpers.regex(/^[a-zA-Z0-9!$&*+=?^_`{|}~.-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*$|^[_.@A-Za-z0-9-]+$/),
  },
  firstName: {
    maxLength: maxLength(50),
  },
  lastName: {
    maxLength: maxLength(50),
  },
  email: {
    required,
    minLength: minLength(5),
    maxLength: maxLength(191),
    email,
  },
};

/** The rules of a password, as the other clients validate it. */
export const passwordValidations = { required, minLength: minLength(4), maxLength: maxLength(50) };
