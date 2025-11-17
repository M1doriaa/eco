interface RatingStarsProps {
  rating: number;
  count?: number;
}

export function RatingStars({ rating, count }: RatingStarsProps) {
  return (
    <div className="flex items-center gap-1 text-emerald-500">
      {Array.from({ length: 5 }).map((_, index) => (
        <span key={index}>{index < Math.round(rating) ? "★" : "☆"}</span>
      ))}
      {typeof count !== "undefined" && (
        <span className="ml-1 text-sm text-neutral-500">({count})</span>
      )}
    </div>
  );
}



