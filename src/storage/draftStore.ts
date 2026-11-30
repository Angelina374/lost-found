import type { DraftFields } from '../forms/contracts.ts';

export type StringStore = {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
};

export function draftKey(variant: number) {
  return `lost-found:report:v1:variant-${variant}`;
}

function pickDraftFields(raw: unknown): DraftFields | null {
  if (!raw || typeof raw !== 'object') return null;
  const f = raw as Record<string, unknown>;

  if (
    typeof f.title !== 'string' ||
    typeof f.category !== 'string' ||
    typeof f.description !== 'string' ||
    typeof f.extra !== 'string' ||
    typeof f.foundAt !== 'string' ||
    typeof f.detail !== 'string' ||
    typeof f.handedToOffice !== 'boolean'
  ) {
    return null;
  }

  return {
    title: f.title,
    category: f.category,
    description: f.description,
    extra: f.extra,
    foundAt: f.foundAt,
    detail: f.detail,
    handedToOffice: f.handedToOffice,
  };
}

export function createDraftStore(storage: StringStore, variant: number) {
  const key = draftKey(variant);

  return {
    async load(): Promise<DraftFields | null> {
      const raw = await storage.getItem(key);
      if (raw === null) return null;

      try {
        const parsed = JSON.parse(raw) as unknown;
        if (!parsed || typeof parsed !== 'object') {
          await storage.removeItem(key);
          return null;
        }

        const record = parsed as Record<string, unknown>;
        if (record.version !== 1 || record.variant !== variant) {
          await storage.removeItem(key);
          return null;
        }

        const cleanFields = pickDraftFields(record.fields);
        if (!cleanFields) {
          await storage.removeItem(key);
          return null;
        }

        return cleanFields;
      } catch {
        await storage.removeItem(key);
        return null;
      }
    },

    async save(fields: DraftFields): Promise<void> {
      const cleanFields: DraftFields = {
        title: fields.title,
        category: fields.category,
        description: fields.description,
        extra: fields.extra,
        foundAt: fields.foundAt,
        detail: fields.detail,
        handedToOffice: fields.handedToOffice,
      };

      const payload = JSON.stringify({
        version: 1,
        variant,
        fields: cleanFields,
      });

      await storage.setItem(key, payload);
    },

    async clear(): Promise<void> {
      await storage.removeItem(key);
    },
  };
}