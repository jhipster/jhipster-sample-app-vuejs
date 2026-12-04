import { type Ref } from 'vue';
import { useI18n } from 'vue-i18n';

import dayjs from 'dayjs';

import '@/config/dayjs';

export const DATE_FORMAT = 'YYYY-MM-DD';
export const DATE_TIME_FORMAT = 'YYYY-MM-DD HH:mm';

export const DATE_TIME_LONG_FORMAT = 'YYYY-MM-DDTHH:mm';

export const useDateFormat = <T extends object>({ entityRef }: { entityRef?: Ref<T> } = {}) => {
  const formatDate = (value?: string | number | Date | null): string => (value ? dayjs(value).format(DATE_TIME_FORMAT) : '');
  const dateFormatUtils = {
    convertDateTimeFromServer: (date?: string | Date | null): string | null =>
      date && dayjs(date).isValid() ? dayjs(date).format(DATE_TIME_LONG_FORMAT) : null,
    formatDate,
    formatDuration: (value?: string | null): string => (value ? dayjs.duration(value).humanize() : ''),
  };
  /** Sets the field of the entity to the date and time of the event of an input, as the ISO string the server takes, null when empty. */
  const updateDateTimeField = (field: string, event: Event | { target?: { value?: string } | null }) => {
    const value = (event.target as { value?: string } | null)?.value;
    if (entityRef) {
      (entityRef.value as Record<string, unknown>)[field] = value ? dayjs(value, DATE_TIME_LONG_FORMAT).toISOString() : null;
    }
  };
  const entityUtils = {
    updateInstantField: updateDateTimeField,
    updateZonedDateTimeField: updateDateTimeField,
  };

  const i18n = useI18n();
  const formatDateI18N = (date?: string | Date | null, format = 'short'): string | null =>
    date ? i18n.d(typeof date === 'string' ? Date.parse(date) : date, format) : null;
  const i18nUtils = {
    formatDateI18N,
    formatDateLong: (date?: string | Date | null) => formatDateI18N(date, 'long'),
    formatDateShort: (date?: string | Date | null) => formatDateI18N(date, 'short'),
  };

  return {
    ...dateFormatUtils,
    ...entityUtils,
    ...i18nUtils,
  };
};
