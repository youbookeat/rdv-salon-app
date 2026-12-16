"use client";

import { logoutAction } from "./actions";

export function LogoutButton() {
  return (
    <form action={logoutAction}>
      <button type="submit" className="text-xs font-medium text-neutral-500 active:text-neutral-900">
        Déconnexion
      </button>
    </form>
  );
}
