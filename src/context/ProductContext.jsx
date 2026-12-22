import React, { useContext, useState, useEffect, useRef } from 'react';
import { ProductContext } from './ProductContextDef';
import { db, auth } from '../firebase';
import {
  collection,
  getDocs,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  getDoc,
  setDoc,
  writeBatch
} from 'firebase/firestore';
import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from 'firebase/auth';

export { ProductContext };

export const ProductProvider = ({ children }) => {
  const [products, setProducts] = useState(() => {
    try {
      const saved = localStorage.getItem('amr_products');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [categories, setCategories] = useState(() => {
    try {
      const saved = localStorage.getItem('amr_categories');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Customer records must never be hydrated into application state from browser storage.
  // Legacy localStorage values are read only by the authenticated migration listeners below.
  const [orders, setOrders] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [messages, setMessages] = useState([]);
  const [messagesError, setMessagesError] = useState('');

  const migratedOrdersRef = useRef(false);
  const migratedTicketsRef = useRef(false);

  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [authUser, setAuthUser] = useState(null);

  useEffect(() => {
    try { localStorage.setItem('amr_products', JSON.stringify(products)); } catch {}
  }, [products]);

  useEffect(() => {
    try { localStorage.setItem('amr_categories', JSON.stringify(categories)); } catch {}
  }, [categories]);

  // Do not persist customer orders or repair bookings to localStorage.
  // Keep existing legacy keys untouched until a verified migration can preserve their records.

  useEffect(() => {
    if (!db) {
      console.info('[AMR Computers] Firestore db is unavailable. Using local/offline data.');
      return undefined;
    }

    try {
      const unsubscribe = onSnapshot(
        collection(db, 'products'),
        (snapshot) => {
          const items = snapshot.docs.map((d) => {
            const data = d.data();
            const stock = data.stockQuantity === undefined
              ? (data.inStock === false ? 0 : 5)
              : Number(data.stockQuantity);
            return {
              ...data,
              id: d.id,
              name: typeof data.name === 'string' ? data.name : '',
              price: Number(data.price) || 0,
              stockQuantity: Number.isFinite(stock) ? stock : 0,
              inStock: (Number.isFinite(stock) ? stock : 0) > 0,
              specs: Array.isArray(data.specs) ? data.specs : []
            };
          });
          setProducts(items);
        },
        (error) => console.warn('[AMR Computers] Products subscription fallback:', error)
      );
      return () => unsubscribe();
    } catch (error) {
      console.warn('[AMR Computers] Failed to listen to products collection:', error);
      return undefined;
    }
  }, []);

  useEffect(() => {
    if (!db || !isAdminAuthenticated) return undefined;
    const unsubscribe = onSnapshot(
      collection(db, 'orders'),
      async (snapshot) => {
        if (snapshot.empty && !migratedOrdersRef.current) {
          migratedOrdersRef.current = true;
          let legacy = [];
          try {
            const saved = localStorage.getItem('amr_orders');
            legacy = saved ? JSON.parse(saved) : [];
          } catch {}
          if (Array.isArray(legacy) && legacy.length) {
            try {
              const batch = writeBatch(db);
              legacy.forEach((order, index) => {
                const id = String(order.orderId || order.id || `legacy-order-${index}`).replace(/[^a-zA-Z0-9_-]/g, '-');
                batch.set(doc(db, 'orders', id), { ...order, orderId: order.orderId || id, migratedFromLocalStorage: true }, { merge: true });
              });
              await batch.commit();
              return;
            } catch (error) {
              console.warn('[AMR Computers] Legacy orders migration failed:', error?.code || error?.message || error);
            }
          }
        }
        // Mark migration as handled once a populated cloud snapshot is received.
        // This prevents deleting the last order from re-importing stale localStorage data.
        if (!snapshot.empty) migratedOrdersRef.current = true;

        const cloudOrders = snapshot.docs.map((d) => ({ ...d.data(), id: d.id }));
        setOrders(cloudOrders);
      },
      (error) => console.warn('[AMR Computers] Orders subscription failed:', error?.code || error?.message || error)
    );
    return () => unsubscribe();
  }, [isAdminAuthenticated]);

  useEffect(() => {
    if (!db || !isAdminAuthenticated) return undefined;
    const unsubscribe = onSnapshot(
      collection(db, 'repairBookings'),
      async (snapshot) => {
        if (snapshot.empty && !migratedTicketsRef.current) {
          migratedTicketsRef.current = true;
          let legacy = [];
          try {
            const saved = localStorage.getItem('amr_tickets');
            legacy = saved ? JSON.parse(saved) : [];
          } catch {}
          if (Array.isArray(legacy) && legacy.length) {
            try {
              const batch = writeBatch(db);
              legacy.forEach((ticket, index) => {
                const id = String(ticket.ticketId || ticket.id || `legacy-repair-${index}`).replace(/[^a-zA-Z0-9_-]/g, '-');
                batch.set(doc(db, 'repairBookings', id), { ...ticket, ticketId: ticket.ticketId || id, migratedFromLocalStorage: true }, { merge: true });
              });
              await batch.commit();
              return;
            } catch (error) {
              console.warn('[AMR Computers] Legacy repair bookings migration failed:', error?.code || error?.message || error);
            }
          }
        }
        // Mark migration as handled once a populated cloud snapshot is received.
        // This prevents deleting the last repair booking from re-importing stale localStorage data.
        if (!snapshot.empty) migratedTicketsRef.current = true;

        const cloudTickets = snapshot.docs.map((d) => ({ ...d.data(), id: d.id }));
        setTickets(cloudTickets);
      },
      (error) => console.warn('[AMR Computers] Repair bookings subscription failed:', error?.code || error?.message || error)
    );
    return () => unsubscribe();
  }, [isAdminAuthenticated]);

  // Contact form messages: customers can only create them; only admins can read them.
  useEffect(() => {
    if (!db || !isAdminAuthenticated) return undefined;
    const unsubscribe = onSnapshot(
      collection(db, 'contactMessages'),
      (snapshot) => {
        setMessagesError('');
        setMessages(
          snapshot.docs
            .map((d) => ({ ...d.data(), id: d.id }))
            .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')))
        );
      },
      (error) => {
        console.warn('[AMR Computers] Contact messages subscription failed:', error?.code || error?.message || error);
        setMessagesError(error?.code || 'unknown');
      }
    );
    return () => {
      unsubscribe();
      setMessages([]);
    };
  }, [isAdminAuthenticated]);

  useEffect(() => {
    if (!db) return undefined;

    const unsubscribe = onSnapshot(
      collection(db, 'categories'),
      (snapshot) => {
        // An empty collection must not erase the existing browser category list.
        // The first Admin category save migrates these categories in one atomic batch.
        if (snapshot.empty) return;
        const cloudCategories = snapshot.docs.map((categoryDoc) => ({
          ...categoryDoc.data(),
          id: categoryDoc.id,
          name: typeof categoryDoc.data().name === 'string' ? categoryDoc.data().name : categoryDoc.id,
          icon: categoryDoc.data().icon || 'Sparkles'
        }));
        setCategories(cloudCategories);
      },
      (error) => console.warn('[AMR Computers] Categories subscription failed:', error)
    );

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!auth) {
      setAuthLoading(false);
      return undefined;
    }

    let isMounted = true;
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!isMounted) return;
      setAuthUser(user);
      setAuthLoading(false);

      if (!user) {
        setIsAdminAuthenticated(false);
      } else if (db) {
        try {
          const adminDoc = await getDoc(doc(db, 'admins', user.uid));
          const isAdmin = adminDoc.exists() && adminDoc.data().admin === true;
          if (isMounted) setIsAdminAuthenticated(isAdmin);
        } catch {
          if (isMounted) setIsAdminAuthenticated(false);
        }
      }
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, []);

  const addProduct = async (productData) => {
    if (!db) {
      const localProduct = { ...productData, id: 'local-' + Date.now() };
      setProducts((prev) => [...prev, localProduct]);
      return localProduct;
    }
    const docRef = await addDoc(collection(db, 'products'), productData);
    return { ...productData, id: docRef.id };
  };

  const bulkAddProducts = async (items) => {
    if (!isAdminAuthenticated || !authUser) throw new Error('ADMIN_LOGIN_REQUIRED');
    if (!db) throw new Error('Firebase is unavailable. Products were not imported.');
    if (!Array.isArray(items) || !items.length) throw new Error('No valid products to import.');
    let imported = 0;
    for (let start = 0; start < items.length; start += 450) {
      const batch = writeBatch(db);
      const chunk = items.slice(start, start + 450);
      chunk.forEach((item) => {
        const productRef = doc(collection(db, 'products'));
        batch.set(productRef, {
          ...item,
          name: String(item.name || '').trim(),
          company: String(item.company || 'Other Brands').trim(),
          price: Number(item.price),
          originalPrice: Number(item.originalPrice) || Number(item.price),
          stockQuantity: Math.max(0, Number(item.stockQuantity) || 0),
          inStock: Number(item.stockQuantity) > 0,
          specs: Array.isArray(item.specs) ? item.specs : [],
          isFeatured: false,
          rating: 0,
          reviewsCount: 0
        });
      });
      await batch.commit();
      imported += chunk.length;
    }
    return imported;
  };

  const updateProduct = async (id, updatedData) => {
    setProducts((prev) => prev.map((product) => product.id === id ? { ...product, ...updatedData } : product));
    if (db) {
      try { await updateDoc(doc(db, 'products', id), updatedData); }
      catch (error) { console.warn('Update Firestore failed:', error); }
    }
  };

  const deleteAllProducts = async () => {
    if (!isAdminAuthenticated || !authUser) throw new Error('ADMIN_LOGIN_REQUIRED');
    if (!db) throw new Error('Firebase is unavailable. Products were not deleted.');
    const snapshot = await getDocs(collection(db, 'products'));
    const docs = snapshot.docs;
    for (let start = 0; start < docs.length; start += 450) {
      const batch = writeBatch(db);
      docs.slice(start, start + 450).forEach((productDoc) => batch.delete(productDoc.ref));
      await batch.commit();
    }
    setProducts((prev) => prev.filter((product) => !docs.some((d) => d.id === product.id)));
    return docs.length;
  };

  const deleteProduct = async (id) => {
    setProducts((prev) => prev.filter((product) => product.id !== id));
    if (db) {
      try { await deleteDoc(doc(db, 'products', id)); }
      catch (error) { console.warn('Delete Firestore failed:', error); }
    }
  };

  const toggleStock = async (id) => {
    const item = products.find((product) => product.id === id);
    if (!item) return;
    const inStock = !item.inStock;
    const stockQuantity = inStock ? Math.max(1, Number(item.stockQuantity) || 5) : 0;
    await updateProduct(id, { inStock, stockQuantity });
  };

  const deductStock = async (itemsToDeduct) => {
    if (!Array.isArray(itemsToDeduct) || itemsToDeduct.length === 0) return;
    for (const item of itemsToDeduct) {
      const current = products.find((product) => product.id === item.id);
      if (current) {
        const currentStock = Number.isFinite(Number(current.stockQuantity)) ? Number(current.stockQuantity) : 5;
        const remaining = Math.max(0, currentStock - (Number(item.quantity) || 1));
        await updateProduct(current.id, { stockQuantity: remaining, inStock: remaining > 0 });
      }
    }
  };

  const addCategory = async (category) => {
    const newCategory = {
      id: category.id || category.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      name: category.name,
      icon: category.icon || 'Sparkles',
      ...(category.image ? { image: category.image } : {})
    };

    if (!db) throw new Error('Firebase is not configured. Category was not saved.');

    // Migrate the existing browser categories and add the new category atomically.
    // Stable document IDs make this safe to retry without creating duplicates.
    const batch = writeBatch(db);
    categories.forEach((existingCategory) => {
      if (!existingCategory?.id || existingCategory.id === 'all') return;
      batch.set(doc(db, 'categories', existingCategory.id), {
        name: existingCategory.name || existingCategory.id,
        icon: existingCategory.icon || 'Sparkles',
        ...(existingCategory.image ? { image: existingCategory.image } : {})
      }, { merge: true });
    });
    batch.set(doc(db, 'categories', newCategory.id), {
      name: newCategory.name,
      icon: newCategory.icon,
      ...(newCategory.image ? { image: newCategory.image } : {})
    }, { merge: true });
    await batch.commit();

    setCategories((prev) => {
      const withoutDuplicate = prev.filter((item) => item.id !== newCategory.id);
      return [...withoutDuplicate, newCategory];
    });
    return newCategory;
  };

  const deleteCategory = async (id) => {
    if (id === 'all') return;
    if (!db) throw new Error('Firebase is not configured. Category was not deleted.');
    await deleteDoc(doc(db, 'categories', id));
    setCategories((prev) => prev.filter((category) => category.id !== id));
  };

  const updateCategoryImage = async (id, image) => {
    if (!db) throw new Error('Firebase is not configured. Category image was not saved.');
    if (!id || id === 'all') throw new Error('This category cannot be updated.');
    await updateDoc(doc(db, 'categories', id), { image });
    setCategories((prev) => prev.map((category) => category.id === id ? { ...category, image } : category));
  };

  // The category id stays the same, so products and links keep working.
  // Products also store a copy of the category name, which is updated with it.
  const renameCategory = async (id, name) => {
    const newName = String(name || '').trim();
    if (!db) throw new Error('Firebase is not configured. Category was not renamed.');
    if (!id || id === 'all' || !newName) throw new Error('This category cannot be renamed.');
    const current = categories.find((category) => category.id === id);
    const normalize = (value) => String(value || '').trim().toLowerCase();
    const oldName = normalize(current?.name);
    const affected = products.filter((product) =>
      product.category === id ||
      (oldName && (normalize(product.category) === oldName || normalize(product.categoryName) === oldName))
    );

    let batch = writeBatch(db);
    batch.update(doc(db, 'categories', id), { name: newName });
    for (let index = 0; index < affected.length; index += 1) {
      if (index > 0 && index % 450 === 0) {
        await batch.commit();
        batch = writeBatch(db);
      }
      batch.update(doc(db, 'products', affected[index].id), { category: id, categoryName: newName });
    }
    await batch.commit();
    setCategories((prev) => prev.map((category) => category.id === id ? { ...category, name: newName } : category));
  };

  const addMessage = async (message) => {
    if (!db) throw new Error('Firebase is unavailable. Message was not saved.');
    // Firestore waits indefinitely while offline, so stop waiting and let the form offer WhatsApp.
    let timer;
    const timeout = new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error('MESSAGE_TIMEOUT')), 12000);
    });
    try {
      await Promise.race([
        addDoc(collection(db, 'contactMessages'), {
          ...message,
          status: 'New',
          createdAt: new Date().toISOString()
        }),
        timeout
      ]);
    } finally {
      clearTimeout(timer);
    }
  };

  const updateMessage = async (id, data) => {
    if (!db) throw new Error('Firebase is unavailable. Message was not updated.');
    await updateDoc(doc(db, 'contactMessages', id), data);
  };

  const deleteMessage = async (id) => {
    if (!db) throw new Error('Firebase is unavailable. Message was not deleted.');
    await deleteDoc(doc(db, 'contactMessages', id));
  };

  const addOrder = async (order) => {
    if (!db) throw new Error('Firebase is unavailable. Order was not saved.');
    const id = String(order.orderId || `order-${Date.now()}`).replace(/[^a-zA-Z0-9_-]/g, '-');
    await setDoc(doc(db, 'orders', id), { ...order, orderId: order.orderId || id });
    return { ...order, id, orderId: order.orderId || id };
  };

  const updateOrder = async (id, data) => {
    if (!db) throw new Error('Firebase is unavailable. Order was not updated.');
    const order = orders.find((item) => item.id === id || item.orderId === id);
    const docId = order?.id || String(id);
    await updateDoc(doc(db, 'orders', docId), data);
  };

  const deleteOrder = async (id) => {
    if (!db) throw new Error('Firebase is unavailable. Order was not deleted.');
    const order = orders.find((item) => item.id === id || item.orderId === id);
    await deleteDoc(doc(db, 'orders', order?.id || String(id)));
  };

  const addTicket = async (ticket) => {
    if (!db) throw new Error('Firebase is unavailable. Repair booking was not saved.');
    const id = String(ticket.ticketId || `repair-${Date.now()}`).replace(/[^a-zA-Z0-9_-]/g, '-');
    await setDoc(doc(db, 'repairBookings', id), { ...ticket, ticketId: ticket.ticketId || id });
    return { ...ticket, id, ticketId: ticket.ticketId || id };
  };

  const updateTicket = async (id, data) => {
    if (!db) throw new Error('Firebase is unavailable. Repair booking was not updated.');
    const ticket = tickets.find((item) => item.id === id || item.ticketId === id);
    await updateDoc(doc(db, 'repairBookings', ticket?.id || String(id)), data);
  };

  const deleteTicket = async (id) => {
    if (!db) throw new Error('Firebase is unavailable. Repair booking was not deleted.');
    const ticket = tickets.find((item) => item.id === id || item.ticketId === id);
    await deleteDoc(doc(db, 'repairBookings', ticket?.id || String(id)));
  };

  const openAdmin = () => setIsAdminOpen(true);
  const closeAdmin = () => setIsAdminOpen(false);

  const loginAdmin = async (email, password) => {
    // Fail closed: never grant administrator access when Firebase services are unavailable.
    if (!auth || !db) {
      setIsAdminAuthenticated(false);
      setAuthUser(null);
      throw new Error('FIREBASE_NOT_CONFIGURED');
    }

    const result = await signInWithEmailAndPassword(auth, email.trim(), password);
    setIsAdminAuthenticated(false);
    setAuthUser(result.user);

    // Authentication proves identity only; the admins/{uid} record must authorize admin access.
    try {
      const adminDoc = await getDoc(doc(db, 'admins', result.user.uid));
      if (!adminDoc.exists() || adminDoc.data().admin !== true) {
        await signOut(auth);
        setAuthUser(null);
        setIsAdminAuthenticated(false);
        throw new Error('ADMIN_NOT_AUTHORIZED');
      }
    } catch (error) {
      await signOut(auth).catch(() => {});
      setAuthUser(null);
      setIsAdminAuthenticated(false);
      if (error?.message === 'ADMIN_NOT_AUTHORIZED') throw error;
      throw new Error('ADMIN_VERIFICATION_DENIED');
    }

    setIsAdminAuthenticated(true);
    return true;
  };

  const logoutAdmin = async () => {
    if (auth) await signOut(auth);
    setIsAdminAuthenticated(false);
    setAuthUser(null);
  };

  const resetToDefaults = async () => {
    localStorage.removeItem('amr_products');
    localStorage.removeItem('amr_categories');
    localStorage.removeItem('amr_orders');
    localStorage.removeItem('amr_tickets');
  };

  const contextValue = {
    products, categories, orders, tickets, messages, messagesError,
    addProduct, bulkAddProducts, updateProduct, deleteProduct, deleteAllProducts, toggleStock, deductStock,
    addCategory, deleteCategory, updateCategoryImage, renameCategory,
    addMessage, updateMessage, deleteMessage, addOrder, updateOrder, deleteOrder,
    addTicket, updateTicket, deleteTicket, resetToDefaults,
    isAdminOpen, openAdmin, closeAdmin,
    isAdminAuthenticated, authLoading, authUser, loginAdmin, logoutAdmin
  };

  return <ProductContext.Provider value={contextValue}>{children}</ProductContext.Provider>;
};

export const useProducts = () => {
  const context = useContext(ProductContext);
  if (!context) throw new Error('useProducts must be used within a ProductProvider');
  return context;
};

export default ProductProvider;
