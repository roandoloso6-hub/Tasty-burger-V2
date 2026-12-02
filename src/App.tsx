import { useEffect, useReducer, useRef, useState } from 'react';
import type { FC } from 'react';
import { BurgerCard } from './components/BurgerCard';
import logoImg from './assets/logo.jpg';
import burger1 from './assets/burger1.jpg';
import burger2 from './assets/burger2.jpg';
import burger3 from './assets/burger3.jpg';
import burger4 from './assets/burger4.jpg';
import './App.css';

interface Burger {
  name: string;
  description: string;
  price: number;
  image: string;
  initialStock: number;
}

interface SelectedBurger extends Burger {
  stock: number;
}

interface ProductModalProps {
  burger: SelectedBurger;
  onClose: () => void;
}

interface CartItem {
  burger: Burger;
  quantity: number;
}

interface CheckoutModalProps {
  items: CartItem[];
  total: number;
  onClose: () => void;
  onConfirm: () => void;
}

interface ShopState {
  stock: Record<string, number>;
  cart: Record<string, number>;
}

type ShopAction =
  | { type: 'adjust-stock'; name: string; amount: number }
  | { type: 'add-to-cart'; name: string }
  | { type: 'complete-checkout' };

const burgers: Burger[] = [
  {
    name: 'Volcano Burger',
    description: 'Volcano Burger with fiery spicy sauce and melting cheese...',
    price: 159.00,
    image: burger1,
    initialStock: 4,
  },
  {
    name: 'Bacon & Cheese',
    description: 'Bacon & Cheese with crispy bacon and cheddar...',
    price: 189.00,
    image: burger2,
    initialStock: 1,
  },
  {
    name: 'Sizzlin\' Spicy Chicken',
    description: 'Sizzlin\' Spicy Chicken with spicy glaze...',
    price: 169.00,
    image: burger3,
    initialStock: 4,
  },
  {
    name: 'Mushroom Swiss Deluxe',
    description: 'Mushroom Swiss Deluxe with sautéed mushrooms...',
    price: 149.00,
    image: burger4,
    initialStock: 4,
  },
];

const createInitialShopState = (): ShopState => ({
  stock: Object.fromEntries(burgers.map((burger) => [burger.name, burger.initialStock])),
  cart: {},
});

const shopReducer = (state: ShopState, action: ShopAction): ShopState => {
  switch (action.type) {
    case 'adjust-stock':
      return {
        ...state,
        stock: {
          ...state.stock,
          [action.name]: Math.max(0, state.stock[action.name] + action.amount),
        },
      };
    case 'add-to-cart':
      if (state.stock[action.name] < 1) return state;
      return {
        stock: { ...state.stock, [action.name]: state.stock[action.name] - 1 },
        cart: { ...state.cart, [action.name]: (state.cart[action.name] ?? 0) + 1 },
      };
    case 'complete-checkout':
      return { ...state, cart: {} };
  }
};

const ProductModal: FC<ProductModalProps> = ({ burger, onClose }) => {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className="product-modal"
      aria-labelledby="product-modal-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) dialogRef.current?.close();
      }}
    >
      <button
        type="button"
        className="product-modal-close"
        aria-label="Close product details"
        onClick={() => dialogRef.current?.close()}
      >
        &times;
      </button>
      <img src={burger.image} alt={burger.name} className="product-modal-img" />
      <h2 id="product-modal-title">{burger.name}</h2>
      <p className="product-modal-description">{burger.description}</p>
      <p><strong>Price:</strong> ₱{burger.price.toFixed(2)}</p>
      <p><strong>Ratings:</strong> <span className="stars">⭐⭐⭐⭐⭐</span></p>
      <p><strong>Stock:</strong> {burger.stock}/{burger.initialStock}</p>
    </dialog>
  );
};

const CheckoutModal: FC<CheckoutModalProps> = ({ items, total, onClose, onConfirm }) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isComplete, setIsComplete] = useState(false);

  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  const handleConfirm = (event: React.FormEvent) => {
    event.preventDefault();
    onConfirm();
    setIsComplete(true);
  };

  return (
    <dialog
      ref={dialogRef}
      className="product-modal checkout-modal"
      aria-labelledby="checkout-modal-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) dialogRef.current?.close();
      }}
    >
      <button
        type="button"
        className="product-modal-close"
        aria-label="Close checkout"
        onClick={() => dialogRef.current?.close()}
      >
        &times;
      </button>
      {isComplete ? (
        <div role="status">
          <h2 id="checkout-modal-title">Order placed!</h2>
          <p>Thank you for your purchase.</p>
        </div>
      ) : (
        <form onSubmit={handleConfirm}>
          <h2 id="checkout-modal-title">Order Summary</h2>
          <ul className="checkout-items">
            {items.map(({ burger, quantity }) => (
              <li key={burger.name}>
                <span>{quantity} × {burger.name}</span>
                <strong>₱{(burger.price * quantity).toFixed(2)}</strong>
              </li>
            ))}
          </ul>
          <p className="checkout-total">
            <strong>Total: ₱{total.toFixed(2)}</strong>
          </p>
          <button type="submit" className="add-to-cart-btn">
            Confirm Order
          </button>
        </form>
      )}
    </dialog>
  );
};

export function App() {
  const [shop, dispatch] = useReducer(shopReducer, undefined, createInitialShopState);
  const [selectedBurger, setSelectedBurger] = useState<SelectedBurger | null>(null);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const cartItems = burgers
    .filter((burger) => (shop.cart[burger.name] ?? 0) > 0)
    .map((burger) => ({ burger, quantity: shop.cart[burger.name] }));
  const cartCount = cartItems.reduce((count, item) => count + item.quantity, 0);
  const cartTotal = cartItems.reduce(
    (total, item) => total + item.burger.price * item.quantity,
    0,
  );

  return (
    <div className="app-container">
      <header className="navbar">
        <div className="logo-section">
          <img src={logoImg} alt="Burgers Logo" className="nav-logo" />
        </div>
        <nav className="nav-links">
          <a href="#about">ABOUT</a>
          <a href="#menu" className="active">OUR MENU</a>
          <a href="#shop">SHOP</a>
          <a href="#contact">CONTACT</a>
          <a href="#cart" className="cart-icon">🛒</a>
        </nav>
      </header>

      <main className="main-content">
        <h1 className="brand-title">Roan Burger</h1>

        <div className="burgers-grid">
          {burgers.map((burger, index) => (
            <BurgerCard
              key={index}
              {...burger}
              stock={shop.stock[burger.name]}
              onSelect={() => setSelectedBurger({ ...burger, stock: shop.stock[burger.name] })}
              onStockChange={(amount) => dispatch({
                type: 'adjust-stock',
                name: burger.name,
                amount,
              })}
              onAddToCart={() => dispatch({ type: 'add-to-cart', name: burger.name })}
            />
          ))}
        </div>
      </main>

      <footer className="cart-bar" id="cart">
        <div className="cart-info">
          Items in Cart: <strong>{cartCount}</strong> | Total: <strong>₱{cartTotal.toFixed(2)}</strong>
        </div>
        <button
          className="checkout-btn"
          disabled={cartCount === 0}
          onClick={() => setIsCheckoutOpen(true)}
        >
          Proceed to Checkout
        </button>
      </footer>

      {selectedBurger && (
        <ProductModal
          burger={selectedBurger}
          onClose={() => setSelectedBurger(null)}
        />
      )}
      {isCheckoutOpen && (
        <CheckoutModal
          items={cartItems}
          total={cartTotal}
          onClose={() => setIsCheckoutOpen(false)}
          onConfirm={() => dispatch({ type: 'complete-checkout' })}
        />
      )}
    </div>
  );
}

export default App;