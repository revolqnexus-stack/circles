import { cookies } from 'next/headers';
import { getRequestConfig } from 'next-intl/server';
import en from '../../messages/en.json';
import ml from '../../messages/ml.json';
import { localeCookie, mergeMessages, resolveLocale } from './config';

// English first; Malayalam strings are added to messages/ml.json and fall back to English.
// Locale comes from a cookie (no locale in URLs yet). See docs/decisions.md.
export default getRequestConfig(async () => {
  const store = await cookies();
  const locale = resolveLocale(store.get(localeCookie)?.value);
  const messages = locale === 'ml' ? mergeMessages(en, ml) : en;
  return { locale, messages, timeZone: 'Asia/Kolkata' };
});
