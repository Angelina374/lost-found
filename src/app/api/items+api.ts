import { itemStore } from '../../lib/db.ts';
import { errorResponse, HttpError, requireVariant } from '../../lib/http.ts';
import { randomUUID } from 'node:crypto';
import { fieldErrors } from '../../forms/contracts.ts';
import { createItemSchema } from '../../forms/itemSchema.ts';

// GET /api/items?q=...&category=...
export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const q = (url.searchParams.get('q') ?? '').trim();
    const category = url.searchParams.get('category') ?? '';
    if (q.length > 80) throw new HttpError(400, 'Запрос длиннее 80 символов');
    if (category && !requireVariant().categories.some((item) => item.id === category)) {
      throw new HttpError(400, `Неизвестная категория: ${category}`);
    }
    const store = await itemStore();
    const items = await store.list({ q: q || undefined, category: category || undefined });
    return Response.json({ items, store: store.kind });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    const config = requireVariant();
    const rawBody = await request.text();

    if (rawBody.length > 8192) {
      throw new HttpError(413, 'Тело запроса слишком длинное');
    }

    let body: unknown;
    try {
      body = JSON.parse(rawBody);
    } catch {
      throw new HttpError(400, 'Некорректный JSON в теле запроса');
    }

    const result = createItemSchema(config).safeParse(body);
    if (!result.success) {
      return Response.json(
        {
          error: 'Проверьте поля заявки',
          fieldErrors: fieldErrors(result.error.issues),
        },
        { status: 400 }
      );
    }

    const { phone, ...publicFields } = result.data;
    const store = await itemStore();
    const item = await store.create({
      ...publicFields,
      _id: `F-${randomUUID()}`,
      status: 'stored',
      reporterPhone: phone,
    });

    return Response.json({ item, store: store.kind }, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}