const CONFIG = {
  REVIEWS_PER_PAGE_MOBILE: 2,
  REVIEWS_PER_PAGE_DESKTOP: 4,
  ANIMATION_DURATION: 400,
};

let allReviews = [];
let currentIndex = 0;
let reviewsPerPage = getReviewsPerPage();

// initialize carousel when the page loads
document.addEventListener("DOMContentLoaded", function () {
  initializeCarousel();
  setupResponsiveListener();
});

async function initializeCarousel() {
  try {
    const reviews = await fetchGoogleReviews();

    if (reviews && reviews.length > 0) {
      allReviews = reviews;
      displayReviews();
      updateNavigationButtons();

      document.getElementById("placeInfo").innerHTML = "Showing reviews";
    } else {
      alert("No reviews found for this location.");
    }
  } catch (error) {
    alert("Failed to load reviews. Please check your API configuration.");
    console.error("Error loading reviews:", error);
  }
}

async function fetchGoogleReviews() {
  const url = "https://api-places.netlify.app/reviews";

  try {
    const response = await fetch(url);
    const data = await response.json();

    if (data.status === "OK") {
      return data.result.reviews || [];
    } else {
      throw new Error(`API Error: ${data.status}`);
    }
  } catch (error) {
    console.error("Error fetching reviews:", error);
    throw error;
  }
}

function displayReviews() {
  const carousel = document.getElementById("reviewsCarousel");
  const startIndex = currentIndex;
  const endIndex = Math.min(startIndex + reviewsPerPage, allReviews.length);
  const currentReviews = allReviews.slice(startIndex, endIndex);

  carousel.innerHTML = "";

  currentReviews.forEach((review) => {
    const reviewCard = createReviewCard(review);
    carousel.appendChild(reviewCard);
  });
}

// single review card
function createReviewCard(review) {
  const card = document.createElement("div");
  card.className = "review-card";

  const authorInitial = review.author_name
    ? review.author_name.charAt(0).toUpperCase()
    : "?";
  const stars = generateStarRating(review.rating);
  const reviewDate = formatDate(review.time);

  card.innerHTML = `
                     <div class="review-header">
                         <div class="reviewer-avatar">${authorInitial}</div>
                         <div class="reviewer-info">
                             <h3>${review.author_name || "Anonymous"}</h3>
                             <div class="rating">${stars}</div>
                             <div class="review-date">${reviewDate}</div>
                         </div>
                     </div>
                     <div class="review-text">${review.text || "No review text available."}</div>
                 `;

  return card;
}

function generateStarRating(rating) {
  let stars = "";
  for (let i = 1; i <= 5; i++) {
    if (i <= rating) {
      stars += '<span class="star">★</span>';
    } else {
      stars += '<span class="star empty">★</span>';
    }
  }
  return stars;
}

function formatDate(timestamp) {
  const date = new Date(timestamp * 1000);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function navigateCarousel(direction) {
  const maxIndex = Math.max(0, allReviews.length - reviewsPerPage);

  if (direction === 1 && currentIndex < maxIndex) {
    currentIndex = Math.min(currentIndex + reviewsPerPage, maxIndex);
  } else if (direction === -1 && currentIndex > 0) {
    currentIndex = Math.max(currentIndex - reviewsPerPage, 0);
  } else {
    return;
  }

  displayReviews();
  updateNavigationButtons();
}

function updateNavigationButtons() {
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");
  const maxIndex = Math.max(0, allReviews.length - reviewsPerPage);

  prevBtn.disabled = currentIndex <= 0;
  nextBtn.disabled = currentIndex >= maxIndex;
}

function getReviewsPerPage() {
  return window.innerWidth <= 768
    ? CONFIG.REVIEWS_PER_PAGE_MOBILE
    : CONFIG.REVIEWS_PER_PAGE_DESKTOP;
}

function setupResponsiveListener() {
  window.addEventListener("resize", function () {
    const newReviewsPerPage = getReviewsPerPage();
    if (newReviewsPerPage !== reviewsPerPage) {
      reviewsPerPage = newReviewsPerPage;
      currentIndex = 0; // Reset to beginning

      displayReviews();
      updateNavigationButtons();
    }
  });
}
