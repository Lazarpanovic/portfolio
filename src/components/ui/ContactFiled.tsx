type ContactFieldProps = {
  label: string;
  name: string;
  type?: string;
  value: string;
  error?: string;
  onChange: (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => void;
};

const autoComplete: Record<string, string> = {
  firstName: "given-name",
  lastName: "family-name",
  email: "email",
  phone: "tel",
};

export default function ContactField({
  label,
  name,
  type = "text",
  value,
  error,
  onChange,
}: ContactFieldProps) {
  return (
    <div className="relative">
      <div className={`floating-field ${error ? "floating-field-error" : ""}`}>
        <input
          id={name}
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          placeholder=" "
          autoComplete={autoComplete[name]}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${name}-error` : undefined}
          className="floating-input"
        />
        <label htmlFor={name} className="floating-label">
          {label}
        </label>
      </div>

      {error ? (
        <p id={`${name}-error`} className="input-error-text">
          {error}
        </p>
      ) : null}
    </div>
  );
}
