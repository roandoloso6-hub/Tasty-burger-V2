import { useState } from 'react';
import type { FC } from 'react';

interface BurgerProps {
  name: string;
  description: string;
  price: number;
  image: string;
  initialStock: number;
  stock: number;
  onSelect: () => void;
  onStockChange: (amount: number) => void;
  onAddToCart: () => void;
}

export const BurgerCard: FC<BurgerProps> = ({
  name,
  description,
  price,
  image,
  initialStock,
  stock,
  onSelect,
  onStockChange,
  onAddToCart,
}) => {
  const [comment, setComment] = useState('');
  const [reviews, setReviews] = useState<string[]>([
    '5 Stars - Extremely delicious and worth it!',
    '5 Stars - Very fresh ingredients.'
  ]);

  const handleAddReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (comment.trim() !== '') {
      setReviews([...reviews, `5 Stars - ${comment}`]);
      setComment('');
    }
  };

  return (
    <div className="burger-card">
      <button
        type="button"
        className="product-select"
        aria-label={`View details for ${name}`}
        onClick={onSelect}
      >
        <span className="card-img-container">
          <img src={image} alt="" className="burger-img" />
        </span>
        <span className="burger-title">{name}</span>
      </button>
      <p className="burger-desc">Description: {description}</p>

      <div className="price-tag">
        <strong>Price: ₱{price.toFixed(2)}</strong>
      </div>

      <div className="ratings-container">
        <span className="label">Ratings: </span>
        <span className="stars">⭐⭐⭐⭐⭐</span>
      </div>

      <div className="stock-container">
        <span className="stock-label">Stock: {stock}/{initialStock}</span>
        <div className="counter-btns">
          <button
            type="button"
            className="btn-minus"
            aria-label={`Decrease ${name} stock`}
            onClick={() => onStockChange(-1)}
          >
            -
          </button>
          <span className="divider">/</span>
          <button
            type="button"
            className="btn-plus"
            aria-label={`Increase ${name} stock`}
            onClick={() => onStockChange(1)}
          >
            +
          </button>
        </div>
      </div>

      <details className="reviews-dropdown">
        <summary>Customer Reviews</summary>
        <ul className="reviews-list">
          {reviews.map((rev, idx) => (
            <li key={idx}>{rev}</li>
          ))}
        </ul>
      </details>

      <form onSubmit={handleAddReview} className="review-form">
        <input
          type="text"
          placeholder="Leave a comment..."
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          className="review-input"
        />
      </form>

      <button
        type="button"
        className="add-to-cart-btn"
        disabled={stock === 0}
        onClick={onAddToCart}
      >
        {stock === 0 ? 'Out of Stock' : 'Add to Cart'}
      </button>
    </div>
  );
};