// import { FaStar, FaStarHalfAlt } from "react-icons/fa";

// interface StarRatingProps {
//   rating: number;
// }

// const StarRating = ({ rating }: StarRatingProps) => {
//   const fullStars = Math.floor(rating);
//   const hasHalfStar = rating % 1 >= 0.3 && rating % 1 <= 0.7;

//   return (
//     <div className="flex items-center gap-1">
//       {Array.from({ length: fullStars }, (_, i) => (
//         <FaStar key={`full-${i}`} className="text-yellow-500 text-xs" />
//       ))}
//       {hasHalfStar && <FaStarHalfAlt className="text-yellow-500 text-xs" />}
//     </div>
//   );
// };

// export default StarRating;

import { Star } from "lucide-react";

interface StarRatingProps {
  rating: number;
}

const StarRating = ({ rating }: StarRatingProps) => {
  const filledStars = Math.floor(rating);
  const hasHalfStar = rating % 1 !== 0;

  function halfStarOpacity(rating: number) {
    if (rating % 1 >= 0.1 && rating % 1 <= 0.3) {
      return "opacity-10";
    } else if (rating % 1 >= 0.4 && rating % 1 <= 0.6) {
      return "opacity-30";
    } else {
      return "opacity-70";
    }
  }

  return (
    <div className="flex items-center">
      {[...Array(filledStars)].map((_, index) => (
        <Star
          key={index}
          className="w-3 h-3 text-yellow-500 fill-yellow-500 text-xs"
        />
      ))}
      {hasHalfStar && (
        <Star
          className={`w-3 h-3 text-yellow-500 fill-yellow-500 text-xs ${halfStarOpacity(
            rating
          )}`}
        />
      )}
    </div>
  );
};

export default StarRating;
