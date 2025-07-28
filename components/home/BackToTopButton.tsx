// "use client";

// export default function BackToTopButton() {
//   return (
//     <button
//       onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
//       className="fixed bottom-8 right-8 bg-gradient-primary hover:bg-primary-700 text-white p-4 rounded-full shadow-lg hover:shadow-xl transform hover:scale-110 transition-all duration-300 z-40 opacity-0 invisible"
//       id="back-to-top"
//       aria-label="Back to top"
//     >
//       <svg
//         className="w-6 h-6"
//         fill="none"
//         stroke="currentColor"
//         viewBox="0 0 24 24"
//       >
//         <path
//           strokeLinecap="round"
//           strokeLinejoin="round"
//           strokeWidth={2}
//           d="M5 10l7-7m0 0l7 7m-7-7v18"
//         />
//       </svg>
//     </button>
//   );
// }

"use client";

import { useEffect } from "react";

export default function BackToTopButton() {
  useEffect(() => {
    const handleScroll = () => {
      const btn = document.getElementById("back-to-top");
      if (!btn) return;

      if (window.pageYOffset > 300) {
        btn.classList.remove("opacity-0", "invisible");
        btn.classList.add("opacity-100", "visible");
      } else {
        btn.classList.add("opacity-0", "invisible");
        btn.classList.remove("opacity-100", "visible");
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <button
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      className="fixed bottom-8 right-8 bg-gradient-primary hover:bg-primary-700 text-white p-4 rounded-full shadow-lg hover:shadow-xl transform hover:scale-110 transition-all duration-300 z-40 opacity-0 invisible"
      id="back-to-top"
      aria-label="Back to top"
    >
      <svg
        className="w-6 h-6"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M5 10l7-7m0 0l7 7m-7-7v18"
        />
      </svg>
    </button>
  );
}
