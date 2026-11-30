import type { FormEvent, ReactNode } from "react";

type AuthLayoutProps = {
  eyebrow: string;
  title: string;
  lead: string;
  error: string | null;
  onSubmit: (event: FormEvent) => void;
  children: ReactNode;
};

/** The two-column login and register screen: copy on the left, form card on the right. */
export function AuthLayout({ eyebrow, title, lead, error, onSubmit, children }: AuthLayoutProps) {
  return (
    <section className="auth-layout">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="auth-layout__title">{title}</h1>
        <p className="auth-layout__lead">{lead}</p>
      </div>
      <form className="form-card" onSubmit={onSubmit}>
        {children}
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
      </form>
    </section>
  );
}
