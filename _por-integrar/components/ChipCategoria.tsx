import { COLOR_CATEGORIA, type Categoria } from "@/lib/types";

export default function ChipCategoria({
  categoria,
  className = "",
}: {
  categoria: Categoria;
  className?: string;
}) {
  const color = COLOR_CATEGORIA[categoria];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${className}`}
      style={{ color, backgroundColor: `${color}1a` }}
    >
      <span
        className="h-1.5 w-1.5 rounded-full"
        style={{ backgroundColor: color }}
      />
      {categoria}
    </span>
  );
}
