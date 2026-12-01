"use client";
export function AuthMessage({ message }: { message: string }) {
  if (!message) return null;
  return <div className="form-error" role="alert">{message}</div>;
}
