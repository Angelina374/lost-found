import { Controller, type Control, type FieldErrors } from 'react-hook-form';
import { Text, TextInput, View } from 'react-native';
import { formStyles } from './formStyles.ts';
import type { ItemFormValues } from './itemSchema.ts';

export function DescriptionField({ control, errors, disabled }: {
  control: Control<ItemFormValues>; errors: FieldErrors<ItemFormValues>; disabled: boolean;
}) {
  const errorMessage = errors.description?.message;

  return (
    <View style={formStyles.field}>
      <Text style={formStyles.label}>Описание</Text>
      <Controller
        control={control}
        name="description"
        render={({ field: { value, onChange, onBlur, ref } }) => (
          <TextInput
            ref={ref}
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            multiline
            editable={!disabled}
            accessibilityLabel="Описание"
            accessibilityHint={errorMessage}
            style={[
              formStyles.input,
              formStyles.multiline,
              errorMessage ? formStyles.inputError : null,
            ]}
          />
        )}
      />
      {errorMessage ? (
        <Text accessibilityRole="alert" style={formStyles.error}>
          {errorMessage}
        </Text>
      ) : null}
    </View>
  );
}