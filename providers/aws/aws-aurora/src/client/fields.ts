import type { SqlParameter, Field, ArrayValue, ColumnMetadata } from '@aws-sdk/client-rds-data';
import type { AnySchema } from '@ez4/schema';
import type { AnyObject } from '@ez4/utils';

import { TypeHint } from '@aws-sdk/client-rds-data';
import { isDate, isDateTime, isTime, isUUID } from '@ez4/utils';
import { UnsupportedFieldTypeError } from '@ez4/pgclient';
import { isJsonLikeField } from '@ez4/pgclient/utils';
import { SchemaType } from '@ez4/schema';

const TIME_PATTERN = /^\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?/;

export const prepareFieldData = (name: string, value: unknown, schema: AnySchema, nested?: boolean): SqlParameter => {
  if (!nested && value === null) {
    return getNullFieldData(name);
  }

  if (nested || isJsonLikeField(schema)) {
    return getJsonFieldData(name, value);
  }

  switch (schema.type) {
    case SchemaType.Boolean:
      return getBooleanFieldData(name, value as boolean);

    case SchemaType.Number:
      return getNumberFieldData(name, value as number, schema.format);

    case SchemaType.String:
      return getStringFieldData(name, value as string, schema.format);

    default:
      return getTextFieldData(name, value as string);
  }
};

export const detectFieldData = (name: string, value: unknown, nested?: boolean): SqlParameter => {
  if (nested) {
    return getJsonFieldData(name, value);
  }

  switch (typeof value) {
    case 'boolean': {
      return getBooleanFieldData(name, value);
    }

    case 'number': {
      if (Number.isSafeInteger(value)) {
        return getIntegerFieldData(name, value);
      }

      return getDecimalFieldData(name, value);
    }

    case 'string': {
      if (isDateTime(value)) {
        return getDateTimeFieldData(name, value);
      }

      if (isDate(value)) {
        return getDateFieldData(name, value);
      }

      if (isTime(value)) {
        return getTimeFieldData(name, value);
      }

      if (isUUID(value)) {
        return getUuidFieldData(name, value);
      }

      return getTextFieldData(name, value);
    }

    case 'object': {
      if (value instanceof Date) {
        return getDateTimeFieldData(name, value.toISOString());
      }

      if (value !== null) {
        return getJsonFieldData(name, value);
      }

      return getNullFieldData(name);
    }

    default:
      throw new UnsupportedFieldTypeError(name, typeof value);
  }
};

export const parseRecordsWithMetadata = (records: Field[][], metadata: ColumnMetadata[]): AnyObject[] => {
  const columns = metadata.map(({ label, name }, index) => label ?? name ?? `${++index}`);
  const types = metadata.map(({ typeName }) => typeName ?? 'unknown');

  return parseRecordsWithColumns(records, columns, types);
};

export const parseRecordsWithColumns = (records: Field[][], columns: string[], types?: string[]): AnyObject[] => {
  return records.map((record) => {
    const result: AnyObject = {};

    for (let index = 0; index < columns.length; index++) {
      const columnType = types?.[index];
      const columnData = readFieldValue(record[index], columnType);
      const columnName = columns[index];

      result[columnName] = columnData;
    }

    return result;
  });
};

const getBooleanFieldData = (name: string, value: boolean): SqlParameter => {
  return {
    name,
    value: {
      booleanValue: value
    }
  };
};

const getIntegerFieldData = (name: string, value: number): SqlParameter => {
  return {
    name,
    value: {
      longValue: value
    }
  };
};

const getDecimalFieldData = (name: string, value: number): SqlParameter => {
  return {
    name,
    value: {
      doubleValue: value
    }
  };
};

const getTextFieldData = (name: string, value: string): SqlParameter => {
  return {
    name,
    value: {
      stringValue: value
    }
  };
};

const getUuidFieldData = (name: string, value: string): SqlParameter => {
  return {
    typeHint: TypeHint.UUID,
    ...getTextFieldData(name, value)
  };
};

const getDateFieldData = (name: string, value: string): SqlParameter => {
  const date = value.substring(0, 10);

  return {
    typeHint: TypeHint.DATE,
    ...getTextFieldData(name, date)
  };
};

const getTimeFieldData = (name: string, value: string): SqlParameter => {
  const time = TIME_PATTERN.exec(value)?.[0] ?? value.substring(0, 8);

  return {
    typeHint: TypeHint.TIME,
    ...getTextFieldData(name, time)
  };
};

const getDateTimeFieldData = (name: string, value: string): SqlParameter => {
  const timestamp = new Date(value).toISOString();

  const isoDate = timestamp.substring(0, 10);
  const isoTime = timestamp.substring(11, 23);

  return {
    typeHint: TypeHint.TIMESTAMP,
    ...getTextFieldData(name, `${isoDate} ${isoTime}`)
  };
};

const getJsonFieldData = (name: string, value: unknown): SqlParameter => {
  return {
    typeHint: TypeHint.JSON,
    ...getTextFieldData(name, JSON.stringify(value))
  };
};

const getNullFieldData = (name: string): SqlParameter => {
  return {
    name,
    value: {
      isNull: true
    }
  };
};

const getNumberFieldData = (name: string, value: number, format?: string): SqlParameter => {
  if (format === 'integer') {
    return getIntegerFieldData(name, value);
  }

  return getDecimalFieldData(name, value);
};

const getStringFieldData = (name: string, value: string, format?: string): SqlParameter => {
  switch (format) {
    case 'uuid':
      return getUuidFieldData(name, value);

    case 'time':
      return getTimeFieldData(name, value);

    case 'date':
      return getDateFieldData(name, value);

    case 'date-time':
      return getDateTimeFieldData(name, value);

    default:
      return getTextFieldData(name, value);
  }
};

const readFieldValue = (field: Field, type?: string): unknown => {
  if (!field.isNull) {
    if (field.stringValue !== undefined) {
      if (type === 'json' || type === 'jsonb') {
        return JSON.parse(field.stringValue);
      }

      return field.stringValue;
    }

    if (field.longValue !== undefined) {
      return field.longValue;
    }

    if (field.doubleValue !== undefined) {
      return field.doubleValue;
    }

    if (field.booleanValue !== undefined) {
      return field.booleanValue;
    }

    if (field.arrayValue !== undefined) {
      return readArrayValue(field.arrayValue);
    }

    if (field.blobValue !== undefined) {
      return field.blobValue;
    }
  }

  return null;
};

const readArrayValue = (array: ArrayValue): unknown[] => {
  if (array.stringValues !== undefined) {
    return array.stringValues;
  }

  if (array.longValues !== undefined) {
    return array.longValues;
  }

  if (array.doubleValues !== undefined) {
    return array.doubleValues;
  }

  if (array.booleanValues !== undefined) {
    return array.booleanValues;
  }

  if (array.arrayValues !== undefined) {
    return array.arrayValues.map((value) => value && readArrayValue(value));
  }

  return [];
};
