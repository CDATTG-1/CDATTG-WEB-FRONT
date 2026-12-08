import Select from 'react-select';
import { selectStylesSingle, selectTheme } from './selectSearchTheme';

export interface SelectOption {
  value: number;
  label: string;
}

interface SelectSearchProps {
  options: SelectOption[];
  value: number | null | undefined;
  onChange: (value: number | undefined) => void;
  placeholder?: string;
  isDisabled?: boolean;
  isRequired?: boolean;
  ariaLabel?: string;
  /** Para asociar un <label htmlFor="..."> al control nativo de react-select */
  inputId?: string;
}

export function SelectSearch(props: Readonly<SelectSearchProps>) {
  const {
    options,
    value,
    onChange,
    placeholder = 'Buscar...',
    isDisabled = false,
    isRequired = false,
    ariaLabel,
    inputId,
  } = props;
  const selectedOption =
    value !== undefined && value !== null ? options.find((o) => o.value === value) || null : null;

  return (
    <div className="react-select-wrapper w-full">
      <Select<SelectOption, false>
        inputId={inputId}
        options={options}
        value={selectedOption}
        onChange={(opt) => onChange(opt?.value)}
        placeholder={placeholder}
        isDisabled={isDisabled}
        isClearable
        isSearchable
        noOptionsMessage={() => 'Sin opciones'}
        loadingMessage={() => 'Cargando...'}
        theme={selectTheme}
        styles={selectStylesSingle}
        menuPortalTarget={document.body}
        menuPosition="fixed"
        required={isRequired}
        aria-label={ariaLabel}
        classNames={{
          control: () => 'w-full',
        }}
      />
    </div>
  );
}
