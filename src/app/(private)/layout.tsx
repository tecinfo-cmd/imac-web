"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState, type PropsWithChildren } from "react";

import { api } from "@/api";
import { useAuthContext } from "@/context";
import { useAuthStore } from "@/store/useAuthStore";
import { useUserRoleStore } from "@/store/useUserRoleStore";
import { readSession } from "@/utils/readSession";
import { parseCookies } from "nookies";

export default function PrivateLayout({ children }: PropsWithChildren) {
  const { signOut } = useAuthContext();
  const pathname = usePathname();
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const cookies = parseCookies();
    const token = cookies["@IMAC:T"];
    const session = readSession(token);
    if (!session || !cookies.email) {
      signOut();
      return;
    }

    const controller = new AbortController();
    setStatus("loading");
    api.get(`/usuario/email/${cookies.email}`, { signal: controller.signal })
      .then(({ data }) => {
        if (controller.signal.aborted || parseCookies()["@IMAC:T"] !== token) return;
        const role = session.role || data.cargo?.toUpperCase();
        if (!role) {
          setStatus("error");
          return;
        }
        useAuthStore.getState().setUserData(data);
        useUserRoleStore.getState().setRole(role);
        setStatus("ready");
      })
      .catch((error) => {
        if (!controller.signal.aborted && parseCookies()["@IMAC:T"] === token) {
          if (error.response?.status === 401) return signOut();
          setStatus("error");
        }
      });
    return () => controller.abort();
  }, [signOut, attempt]);

  useEffect(() => {
    if (status === "ready" && !readSession(parseCookies()["@IMAC:T"])) {
      setStatus("loading");
      signOut();
    }
  }, [pathname, signOut, status]);

  if (status === "loading") return <p role="status">Carregando sessão…</p>;
  if (status === "error") {
    return (
      <main className="p-6">
        <p role="alert">Não foi possível carregar seu perfil.</p>
        <button onClick={() => setAttempt((value) => value + 1)}>Tentar novamente</button>
        <button className="ml-4" onClick={signOut}>Sair</button>
      </main>
    );
  }
  return children;
}
