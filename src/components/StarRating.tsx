import { useState } from 'react';
import { StarIcon } from './icons';

interface StarRatingProps {
  value: number;
  onChange: (rating: number) => void;
  size?: number;
}

/** Clicking the currently-set star clears the rating back to 0. */
export function StarRating({ value, onChange, size = 18 }: StarRatingProps) {
  const [hovered, setHovered] = useState<number | null>(null);
  const active = hovered ?? value;

  return (
    <div className="flex items-center gap-0.5" onMouseLeave={() => setHovered(null)}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          aria-label={`Rate ${n} star${n > 1 ? 's' : ''}`}
          className="text-star dark:text-star-dark p-0.5 leading-none"
          onMouseEnter={() => setHovered(n)}
          onClick={() => onChange(value === n ? 0 : n)}
        >
          <StarIcon filled={n <= active} width={size} height={size} />
        </button>
      ))}
    </div>
  );
}
