import { api } from "@/api";
import { useMutation, useQuery } from "@tanstack/react-query";

const API_URL = `${process.env.NEXT_PUBLIC_API_HOST}frigorificos`;

export function useAbattoirUser() {
  return useQuery({
    queryKey: ["abattoir-user"],
    queryFn: async () => {
      const { data } = await api.get(`${API_URL}/usuario`);
      return data;
    },
  });
}

export function useAbattoirElegibilities(
  filters = {},
  page = 1,
  refreshKey = 0
) {
  const limit = 10;
  return useQuery({
    queryKey: ["elegibilities", page, filters, refreshKey],
    queryFn: async () => {
      const { data } = await api.get(`${API_URL}/elegibilidades`, {
        params: { page, size: limit, ...filters },
      });
      console.log(data);
      return {
         data: (data[0] ?? []).map((item: any) => ({
          ...item,
          carEstadual: item.propriedades?.[0]?.carEstadual,
        })),
        total: data[1] ?? 0,
        page,
        size: limit,
      };
    },
  });
}

export function useCheckElegibility(options: any = {}) {
  return useMutation({
    mutationFn: async (numeroCar: string) => {
      const { data } = await api.get(`${API_URL}/elegibilidade/${numeroCar}`);
      return data;
    },
    ...options,
  });
}

export function useCreateProdutor(options: any = {}) {
  return useMutation({
    mutationFn: async (produtorData: any) => {
      const { data } = await api.post(`${API_URL}/produtor`, produtorData);
      return data;
    },
    ...options,
  });
}

export function useCheckExistsProdutor(email: string) {
  return useQuery({
    queryKey: ["exists-produtor", email],
    queryFn: async () => {
      const { data } = await api.get(`${API_URL}/usuario/${email}`);
      return data;
    },
    enabled: !!email,
  });
}

export function useAssociateUser(options: any = {}) {
  return useMutation<any, any, { idUsuario: number; idSolicitacao: number; idFrogorifico: number }>({
    mutationFn: async (params) => {
      const { data } = await api.get(`${API_URL}/associa-usuario`, {
        params: { idUsuario: params.idUsuario, idSolicitacao: params.idSolicitacao, idFrogorifico: params.idFrogorifico },
      });
      return data;
    },
    ...options,
  });
}
