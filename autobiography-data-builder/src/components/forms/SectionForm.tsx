'use client';

import { useEffect } from 'react';
import { DefaultValues, Path, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { SectionDefinition, sectionSchemas, SectionFormValues } from '@/constants/sections';
import { SectionKey } from '@/types/autobiography';

type SectionFormProps<Key extends SectionKey> = {
  section: SectionDefinition;
  sectionKey: Key;
  defaultValues: SectionFormValues[Key];
  onSubmit: (values: SectionFormValues[Key]) => Promise<void>;
  isSaving: boolean;
};

export function SectionForm<Key extends SectionKey>({
  section,
  sectionKey,
  defaultValues,
  onSubmit,
  isSaving,
}: SectionFormProps<Key>) {
  const schema = sectionSchemas[sectionKey];
  const defaultFormValues = defaultValues as DefaultValues<SectionFormValues[Key]>;
  const form = useForm<SectionFormValues[Key]>({
    resolver: zodResolver(schema),
    defaultValues: defaultFormValues,
  });

  useEffect(() => {
    form.reset(defaultValues);
  }, [defaultValues, form]);

  const submit = form.handleSubmit(async (values) => {
    await onSubmit(values);
  });

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      {section.fields.map((field) => {
        const fieldName = field.name as Path<SectionFormValues[Key]>;
        const error = form.formState.errors[fieldName]?.message;
        const commonProps = {
          id: `${section.id}-${field.name}`,
          ...form.register(fieldName),
        };

        return (
          <div key={field.name} className="flex flex-col gap-2">
            <label htmlFor={commonProps.id} className="text-sm font-medium text-slate-100">
              {field.label}
            </label>
            {field.type === 'textarea' ? (
              <Textarea placeholder={field.placeholder} {...commonProps} rows={5} />
            ) : (
              <Input
                placeholder={field.placeholder}
                type={field.type === 'date' ? 'date' : 'text'}
                {...commonProps}
              />
            )}
            {error && <p className="text-xs text-red-400">{String(error)}</p>}
          </div>
        );
      })}
      <div className="flex items-center justify-end gap-3">
        <Button type="submit" disabled={isSaving} className="min-w-[140px]">
          {isSaving ? 'Saving…' : 'Save Section'}
        </Button>
      </div>
    </form>
  );
}
