"use client";

import { useActionState } from "react";
import { subscribeUser } from "@/lib/actions";
import type { ActionState, SourceType } from "@/lib/types";

const initialState: ActionState = { success: false, message: "" };

export function SubscribeForm({
  sourcePage,
  sourceType = "newsletter_page",
  label = "Subscribe to new records"
}: {
  sourcePage: string;
  sourceType?: SourceType;
  label?: string;
}) {
  const [state, formAction, pending] = useActionState(subscribeUser, initialState);

  return (
    <form action={formAction} className="scl-subscribe-form" noValidate>
      <label htmlFor={`subscribe-${sourcePage}`}>{label}</label>
      <div className="scl-subscribe-row">
        <input
          id={`subscribe-${sourcePage}`}
          type="email"
          name="email"
          placeholder="email"
          required
          aria-describedby={`subscribe-${sourcePage}-status`}
        />
        <input type="hidden" name="source_page" value={sourcePage} />
        <input type="hidden" name="source_type" value={sourceType} />
        <button type="submit" className="button primary" disabled={pending}>
          {pending ? "Saving..." : "Subscribe"}
        </button>
      </div>
      <p id={`subscribe-${sourcePage}-status`} role={state.success ? "status" : "alert"} className="scl-subscribe-status">
        {state.message}
      </p>
    </form>
  );
}
