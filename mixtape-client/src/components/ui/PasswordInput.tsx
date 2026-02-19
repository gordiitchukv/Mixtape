import { useState } from "react";

export default function PasswordInput(
  props: React.InputHTMLAttributes<HTMLInputElement>
) {
  const [visible, setVisible] = useState(false);

  const toggle = () => setVisible((v) => !v);

  return (
    <div className="password-field">
      <input
        {...props}
        type={visible ? "text" : "password"}
        className="form__input"
      />

      <button
        type="button"
        className="password-toggle"
        onClick={toggle}
        tabIndex={-1}
      >
        {visible ? "🙈" : "👁️"}
      </button>
    </div>
  );
}
