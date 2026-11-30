import type { UseFormSetError } from 'react-hook-form';
import { ApiError, createItem } from '../api/client.ts';
import type { Item } from '../lib/types.ts';
import { isFieldName } from './contracts.ts';
import type { ItemFormValues } from './itemSchema.ts';

export async function submitReport(
  values: ItemFormValues,
  setError: UseFormSetError<ItemFormValues>
): Promise<Item | null> {
  try {
    return await createItem(values);
  } catch (error) {
    if (error instanceof ApiError) {
      let hasFieldError = false;

      if (error.fieldErrors) {
        for (const [name, message] of Object.entries(error.fieldErrors)) {
          if (isFieldName(name) && typeof message === 'string' && message) {
            setError(name, { type: 'server', message });
            hasFieldError = true;
          }
        }
      }

      if (!hasFieldError) {
        setError('root.server', {
          type: 'server',
          message: error.message || 'Не удалось отправить заявку',
        });
      }
    } else {
      setError('root.server', {
        type: 'server',
        message: 'Ошибка сети: не удалось связаться с сервером',
      });
    }

    return null;
  }
}