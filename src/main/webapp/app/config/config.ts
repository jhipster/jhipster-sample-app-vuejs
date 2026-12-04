import type { App } from 'vue';
import { type IntlDateTimeFormats, createI18n } from 'vue-i18n';

import { library } from '@fortawesome/fontawesome-svg-core';
import {
  faArrowLeft,
  faArrowsRotate,
  faAsterisk,
  faBan,
  faBars,
  faBook,
  faCloud,
  faDatabase,
  faEye,
  faFlag,
  faFloppyDisk,
  faGaugeHigh,
  faGears,
  faHeart,
  faHouse,
  faListCheck,
  faLock,
  faMagnifyingGlass,
  faPencil,
  faPlus,
  faRightFromBracket,
  faRightToBracket,
  faRoad,
  faSort,
  faSortDown,
  faSortUp,
  faTableList,
  faTrash,
  faUser,
  faUserPlus,
  faUsers,
  faUsersGear,
  faWrench,
  faXmark,
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';

const datetimeFormats: IntlDateTimeFormats = {
  en: {
    short: { year: 'numeric', month: 'short', day: 'numeric', hour: 'numeric', minute: 'numeric' },
    medium: { year: 'numeric', month: 'short', day: 'numeric', weekday: 'short', hour: 'numeric', minute: 'numeric' },
    long: { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long', hour: 'numeric', minute: 'numeric' },
  },
  // jhipster-needle-i18n-language-date-time-format - JHipster will add/remove format options in this object
};

export function initFortAwesome(vue: App) {
  vue.component('FontAwesomeIcon', FontAwesomeIcon);

  library.add(
    faArrowLeft,
    faArrowsRotate,
    faAsterisk,
    faBan,
    faBars,
    faBook,
    faCloud,
    faDatabase,
    faEye,
    faFlag,
    faFloppyDisk,
    faGaugeHigh,
    faGears,
    faHeart,
    faHouse,
    faListCheck,
    faLock,
    faMagnifyingGlass,
    faPencil,
    faPlus,
    faRightFromBracket,
    faRightToBracket,
    faRoad,
    faSort,
    faSortDown,
    faSortUp,
    faTableList,
    faTrash,
    faUser,
    faUserPlus,
    faUsers,
    faUsersGear,
    faWrench,
    faXmark,
    // jhipster-needle-add-icon-to-library - JHipster will add the icons here
  );
}
export function initI18N(opts: Parameters<typeof createI18n>[0] = {}) {
  return createI18n({
    missingWarn: false,
    fallbackWarn: false,
    legacy: false,
    datetimeFormats,
    silentTranslationWarn: true,
    ...opts,
  });
}
