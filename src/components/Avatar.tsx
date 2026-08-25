import type { Perfil } from "@/lib/types";

const TAMANOS = {
  sm: "h-8 w-8 text-base",
  md: "h-10 w-10 text-lg",
  lg: "h-16 w-16 text-3xl",
} as const;

export default function Avatar({
  perfil,
  size = "md",
}: {
  perfil: Perfil;
  size?: keyof typeof TAMANOS;
}) {
  return (
    <span
      title={perfil.nombre}
      className={`${TAMANOS[size]} inline-flex shrink-0 items-center justify-center rounded-full bg-uni-100 ring-1 ring-uni-200 select-none dark:bg-uni-800 dark:ring-uni-700`}
    >
      {perfil.avatar}
    </span>
  );
}
