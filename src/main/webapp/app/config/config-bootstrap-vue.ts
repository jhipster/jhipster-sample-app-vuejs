import type { App } from 'vue';

import {
  BAlert,
  BButton,
  BButtonGroup,
  BCollapse,
  BDropdownItem,
  BForm,
  BFormCheckbox,
  BFormGroup,
  BFormInput,
  BLink,
  BModal,
  BNavItem,
  BNavItemDropdown,
  BNavbar,
  BNavbarBrand,
  BNavbarNav,
  BNavbarToggle,
  BPagination,
  BProgress,
  BProgressBar,
  createBootstrap,
} from 'bootstrap-vue-next';

export function initBootstrapVue(vue: App) {
  vue.use(createBootstrap());

  vue.component('BDropdownItem', BDropdownItem);
  vue.component('BLink', BLink);
  vue.component('BAlert', BAlert);
  vue.component('BButton', BButton);
  vue.component('BButtonGroup', BButtonGroup);
  vue.component('BNavbar', BNavbar);
  vue.component('BNavbarNav', BNavbarNav);
  vue.component('BNavbarBrand', BNavbarBrand);
  vue.component('BNavbarToggle', BNavbarToggle);
  vue.component('BPagination', BPagination);
  vue.component('BProgress', BProgress);
  vue.component('BProgressBar', BProgressBar);
  vue.component('BForm', BForm);
  vue.component('BFormInput', BFormInput);
  vue.component('BFormGroup', BFormGroup);
  vue.component('BFormCheckbox', BFormCheckbox);
  vue.component('BCollapse', BCollapse);
  vue.component('BNavItem', BNavItem);
  vue.component('BNavItemDropdown', BNavItemDropdown);
  vue.component('BModal', BModal);
}
