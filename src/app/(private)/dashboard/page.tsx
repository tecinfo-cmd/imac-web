"use client";

import { DashboardUserLayout } from "@/layouts/DashboardUser";
import { ElegibilityAbattoirLayout } from "@/layouts/ElegibilityAbattoir";
import { FarmLayout } from "@/layouts/Farm";
import { DashboardAdmin } from "@/layouts/Maneger/DashboardAdmin";
import { useAuthStore } from "@/store/useAuthStore";
import { useUserRoleStore } from "@/store/useUserRoleStore";

export default function Dashboard() {
  const { role } = useUserRoleStore();
  const userData = useAuthStore((s) => s.userData);
  const profile = role || userData?.cargo?.toUpperCase();

  switch (profile) {
    case "PRODUTOR":
      return <FarmLayout />;
    case "ANALISTA":
      return <DashboardUserLayout />;
    case "FRIGORIFICO":
      return <ElegibilityAbattoirLayout />;
    case "ADMINISTRATIVO":
      return <DashboardAdmin />;
    default:
      return <p role="alert">Perfil sem painel disponível.</p>;
  }
}
