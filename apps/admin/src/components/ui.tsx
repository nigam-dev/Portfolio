import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from 'react';

export function Card({ children, title }: { children: ReactNode; title?: string }) {
  return (
    <div className="rounded-lg border border-black/10 bg-white p-6 shadow-sm">
      {title && <h2 className="mb-4 text-lg font-semibold">{title}</h2>}
      {children}
    </div>
  );
}

export function Button({ className = '', ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className={`rounded bg-[color:var(--color-brand)] px-4 py-2 text-sm font-medium text-white transition hover:bg-[color:var(--color-brand-dark)] disabled:opacity-50 ${className}`}
    />
  );
}

export function GhostButton({ className = '', ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className={`rounded border border-black/15 px-3 py-1.5 text-sm text-black/70 transition hover:bg-black/5 ${className}`}
    />
  );
}

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`w-full rounded border border-black/15 px-3 py-2 text-sm outline-none focus:border-[color:var(--color-brand)] ${props.className ?? ''}`}
    />
  );
}

export function Textarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={`w-full rounded border border-black/15 px-3 py-2 text-sm outline-none focus:border-[color:var(--color-brand)] ${props.className ?? ''}`}
    />
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1 text-sm">
      <span className="font-medium text-black/70">{label}</span>
      {children}
    </label>
  );
}
