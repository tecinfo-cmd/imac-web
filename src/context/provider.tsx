"use client";
import { useRouter } from "next/navigation";
import {
  createContext,
  PropsWithChildren,
  useCallback,
  useEffect,
  useMemo,
} from "react";

import { setUnauthorizedCallback } from "@/api";
import { useAuthStore } from "@/store/useAuthStore";
import { useUserRoleStore } from "@/store/useUserRoleStore";
import { customToast } from "@/utils/customToast";
import { readSession } from "@/utils/readSession";
import { useQueryClient } from "@tanstack/react-query";
import { destroyCookie, setCookie } from "nookies";

import { SignInCredentials, useSignIn } from "../hooks/useAuth/useSignIn";

export interface AuthContextProps {
  handleSignIn: (credentials: SignInCredentials) => void;
  signOut: () => void;
  isPending: boolean;
}

export const AuthContext = createContext({} as AuthContextProps);

export function AuthProvider({ children }: PropsWithChildren) {
  const router = useRouter();

  const { mutateAsync: signIn, isPending } = useSignIn();
  const { clearSession } = useAuthStore();
  const { setRole, clearRole } = useUserRoleStore();
  const queryClient = useQueryClient();

  const signOut = useCallback(() => {
    destroyCookie(undefined, "@IMAC:T", { path: "/" });
    destroyCookie(undefined, "email", { path: "/" });
    localStorage.clear();
    sessionStorage.clear();
    clearSession();
    clearRole();
    queryClient.clear();
    router.replace("/auth");
  }, [clearRole, clearSession, queryClient, router]);

  useEffect(() => {
    setUnauthorizedCallback(signOut);
    return () => setUnauthorizedCallback(null);
  }, [signOut]);

  const handleSignIn = useCallback(
    async ({ email, senha }: SignInCredentials) => {
      try {
        const data = await signIn({ email, senha });
        const { accessToken } = data;
        const session = readSession(accessToken);
        if (!session) throw new Error("Token inválido ou expirado");
        const isProduction = process.env.NODE_ENV === "production";

        setCookie(undefined, "email", data.email, {
          maxAge: 60 * 60 * 24 * 7,
          path: "/",
          secure: isProduction,
          sameSite: "strict",
        });

        setCookie(undefined, "@IMAC:T", accessToken, {
          maxAge: 60 * 60 * 24 * 7,
          path: "/",
          secure: isProduction,
          sameSite: "strict",
        });
        clearSession();
        if (session.role) setRole(session.role);
        else clearRole();
        router.replace("/dashboard");
      } catch (error) {
        console.error(error);
        customToast.error("Email ou senha inválidos");
      }
    },
    [router, setRole, signIn, clearSession, clearRole]
  );

  const cachedValue = useMemo(() => {
    return {
      handleSignIn,
      isPending,
      signOut,
    };
  }, [handleSignIn, isPending, signOut]);

  return (
    <AuthContext.Provider value={cachedValue}>{children}</AuthContext.Provider>
  );
}
