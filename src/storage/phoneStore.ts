import { phoneSchema } from '../forms/itemSchema.ts';

export const PHONE_KEY = 'lost-found-reporter-phone-v1';

export type SecurePort = {
  available(): Promise<boolean>;
  get(key: string): Promise<string | null>;
  set(key: string, value: string): Promise<void>;
  remove(key: string): Promise<void>;
};

export function createPhoneStore(port: SecurePort) {
  return {
    async load(): Promise<string | null> {
      if (!(await port.available())) return null;

      const raw = await port.get(PHONE_KEY);
      if (!raw) return null;

      const parsed = phoneSchema.safeParse(raw);
      if (!parsed.success) {
        await port.remove(PHONE_KEY);
        return null;
      }

      return parsed.data;
    },

    async save(phone: string): Promise<void> {
      const parsed = phoneSchema.safeParse(phone);
      if (!parsed.success) {
        throw new Error(parsed.error.issues[0]?.message ?? 'Некорректный номер телефона');
      }

      if (!(await port.available())) {
        throw new Error('SecureStore недоступен в браузере');
      }

      await port.set(PHONE_KEY, parsed.data);
    },

    async clear(): Promise<void> {
      if (await port.available()) {
        await port.remove(PHONE_KEY);
      }
    },
  };
}