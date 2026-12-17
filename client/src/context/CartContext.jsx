import { createContext, useCallback, useEffect, useMemo, useState } from 'react';

export const CartContext = createContext(null);

const CART_STORAGE_PREFIX = 'ember_cart_table_';

function getStorageKey(tableNumber) {
  return `${CART_STORAGE_PREFIX}${tableNumber || 'default'}`;
}

function loadCart(tableNumber) {
  if (!tableNumber) return [];
  try {
    const raw = sessionStorage.getItem(getStorageKey(tableNumber));
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [activeTable, setActiveTable] = useState(() => {
    const saved = sessionStorage.getItem('restaurant_table_number');
    return saved ? Number(saved) : null;
  });

  const [items, setItems] = useState(() => loadCart(activeTable));

  const bindTable = useCallback((tableNumber) => {
    const num = Number(tableNumber);
    if (!Number.isInteger(num) || num <= 0) return;
    setActiveTable((prev) => {
      if (prev !== num) {
        setItems(loadCart(num));
      }
      return num;
    });
  }, []);

  useEffect(() => {
    if (!activeTable) return;
    try {
      sessionStorage.setItem(getStorageKey(activeTable), JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [activeTable, items]);

  const addItem = useCallback((menuItem, quantityDelta = 1, note = '') => {
    if (!menuItem || !menuItem.is_available) return;
    setItems((prev) => {
      const existingIndex = prev.findIndex((entry) => entry.menuItem.id === menuItem.id);
      if (existingIndex >= 0) {
        const updated = [...prev];
        const nextQty = updated[existingIndex].quantity + quantityDelta;
        if (nextQty <= 0) {
          updated.splice(existingIndex, 1);
          return updated;
        }
        updated[existingIndex] = {
          ...updated[existingIndex],
          menuItem,
          quantity: Math.min(nextQty, 50),
          note: note !== undefined && note !== '' ? note : updated[existingIndex].note,
        };
        return updated;
      }
      if (quantityDelta <= 0) return prev;
      return [
        ...prev,
        {
          menuItem,
          quantity: Math.min(quantityDelta, 50),
          note: note || '',
        },
      ];
    });
  }, []);

  const updateQuantity = useCallback((menuItemId, nextQuantity) => {
    setItems((prev) => {
      if (nextQuantity <= 0) {
        return prev.filter((entry) => entry.menuItem.id !== menuItemId);
      }
      return prev.map((entry) =>
        entry.menuItem.id === menuItemId
          ? { ...entry, quantity: Math.min(nextQuantity, 50) }
          : entry
      );
    });
  }, []);

  const updateNote = useCallback((menuItemId, note) => {
    setItems((prev) =>
      prev.map((entry) =>
        entry.menuItem.id === menuItemId
          ? { ...entry, note: String(note).slice(0, 200) }
          : entry
      )
    );
  }, []);

  const removeItem = useCallback((menuItemId) => {
    setItems((prev) => prev.filter((entry) => entry.menuItem.id !== menuItemId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const value = useMemo(() => {
    const totalCount = items.reduce((sum, entry) => sum + entry.quantity, 0);
    const estimatedSubtotal = items.reduce(
      (sum, entry) => sum + Number(entry.menuItem.price) * entry.quantity,
      0
    );
    return {
      items,
      activeTable,
      bindTable,
      addItem,
      updateQuantity,
      updateNote,
      removeItem,
      clearCart,
      totalCount,
      estimatedSubtotal: Math.round(estimatedSubtotal * 100) / 100,
    };
  }, [
    items,
    activeTable,
    bindTable,
    addItem,
    updateQuantity,
    updateNote,
    removeItem,
    clearCart,
  ]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
