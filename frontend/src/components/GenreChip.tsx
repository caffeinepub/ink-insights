interface GenreChipProps {
  label: string;
  selected: boolean;
  onClick: () => void;
}

export default function GenreChip({ label, selected, onClick }: GenreChipProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`genre-chip transition-all duration-200 ${selected ? 'genre-chip-active' : 'genre-chip-inactive'}`}
    >
      {label}
    </button>
  );
}
