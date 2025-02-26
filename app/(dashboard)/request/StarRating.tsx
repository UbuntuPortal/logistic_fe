import { Star, StarHalf } from "lucide-react";

interface StarRatingProps {
  rating: number;
}

const StarRating = ({ rating }: StarRatingProps) => {
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 >= 0.3 && rating % 1 <= 0.7;

  return (
    <div className="flex items-center gap-1">
      {Array.from({ length: fullStars }, (_, i) => (
        <Star key={`full-${i}`} className="text-yellow-500 text-xs" />
      ))}
      {hasHalfStar && <StarHalf className="text-yellow-500 text-xs" />}
    </div>
  );
};

export default StarRating;
