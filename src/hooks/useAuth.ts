import useSWR from "swr";

const fetcher = (url: string) =>
  fetch(url, {
    credentials: "include",
  }).then((res) => res.json());

export function useAuth() {
  const { data, error, mutate, isLoading } = useSWR(
    "/api/auth/me",
    fetcher,
    { shouldRetryOnError: false },
  );

  return {
    user: data?.data,
    loading: isLoading,
    error,
    mutate,
    isAuthenticated: Boolean(data?.success),
  };
}



