'use client';

import { Radio, RadioGroup } from '@headlessui/react';
import clsx from 'clsx';
import { useProductDetailPageContext } from '@/components/utils/product-detail-page-context';

const defaultColors = [
  { name: 'Black', bgColor: 'bg-gray-900', selectedColor: 'ring-gray-900' },
  { name: 'White', bgColor: 'bg-white', selectedColor: 'ring-gray-300' },
  { name: 'Blue', bgColor: 'bg-blue-500', selectedColor: 'ring-blue-500' },
];

const colorClassMap = new Map(
  defaultColors.map((color) => [color.name.toLowerCase(), color]),
);

export function ColorPicker({ colors }: { colors?: string[] }) {
  const { color, setColor } = useProductDetailPageContext();
  const options =
    colors && colors.length > 0
      ? colors
      : defaultColors.map((option) => option.name);

  return (
    <div>
      <h2 className="text-sm font-medium text-gray-900">Color</h2>
      <fieldset aria-label="Choose a color" className="mt-2">
        <RadioGroup
          value={color}
          onChange={(newColor) => setColor(newColor)}
          className="flex items-center gap-x-3"
        >
          {options.map((name) => {
            const defined = colorClassMap.get(name.toLowerCase());
            const ringClass = defined?.selectedColor ?? 'ring-gray-300';
            const bgClass = defined?.bgColor ?? 'bg-white';

            return (
              <Radio
                key={name}
                value={name}
                aria-label={name}
                className={clsx(
                  ringClass,
                  'relative -m-0.5 flex cursor-pointer items-center justify-center rounded-full p-0.5 focus:outline-hidden data-checked:ring-2 data-focus:data-checked:ring-3 data-focus:data-checked:ring-offset-1',
                )}
              >
                <span
                  aria-hidden="true"
                  className={clsx(
                    bgClass,
                    'size-8 rounded-full border border-black/10',
                  )}
                  style={defined ? undefined : { backgroundColor: name }}
                />
              </Radio>
            );
          })}
        </RadioGroup>
      </fieldset>
    </div>
  );
}
