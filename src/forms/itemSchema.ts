import { z } from 'zod';
import type { Variant } from '../lib/variant.ts';
import { campusClock, realDate } from '../lib/clock.ts';
export const phoneSchema = z.string().trim().regex(/^\+7\d{10}$/, 'Введите телефон: +7 и ещё 10 цифр');
// Пустые строки допустимы в черновике; проверка отправки строже.
export const emptyForm = (config: Variant) => ({
  title: '', category: config.categories[0].id, description: '', extra: '',
  foundAt: campusClock().date, detail: '', phone: '', handedToOffice: false,
});
export function createItemSchema(config: Variant, now = new Date()) {
  const categoryIds = config.categories.map((c) => c.id);
  const today = campusClock(now).date;

  return z
    .strictObject({
      title: z
        .string()
        .trim()
        .min(3, 'Название: от 3 символов')
        .max(80, 'Название: до 80 символов'),

      category: z.string().refine((val) => categoryIds.includes(val), {
        message: 'Выберите категорию из списка',
      }),

      description: z
        .string()
        .trim()
        .min(5, 'Описание: от 5 символов')
        .max(500, 'Описание: до 500 символов'),

      extra: z
        .string()
        .trim()
        .min(1, `${config.extraLabel}: заполните поле`)
        .max(80, `${config.extraLabel}: до 80 символов`),

      foundAt: z
        .string()
        .trim()
        .refine((val) => realDate(val), 'Укажите существующую дату ГГГГ-ММ-ДД')
        .refine((val) => val >= '2000-01-01', 'Дата не может быть раньше 2000-01-01')
        .refine((val) => val <= today, 'Дата не может быть в будущем'),

      detail: z
        .string()
        .trim()
        .max(80, 'Уточнение: до 80 символов'),

      phone: phoneSchema,

      handedToOffice: z.boolean(),
    })
    .superRefine((data, ctx) => {
      if (data.category === 'keys' && !/^\d{3}$/.test(data.extra)) {
        ctx.addIssue({
          code: 'custom',
          message: 'Укажите ровно 3 цифры комнаты',
          path: ['extra'],
        });
      }
    });
}

export type ItemFormValues = z.infer<ReturnType<typeof createItemSchema>>;
