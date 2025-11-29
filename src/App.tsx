// App.tsx - Shopping List App with Firebase Authentication & Firestore

import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
  User as FirebaseUser
} from 'firebase/auth';
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  onSnapshot,
  serverTimestamp,
  orderBy
} from 'firebase/firestore';
import { auth, db } from './firebaseConfig';

interface ShoppingItem {
  id: string;
  name: string;
  category: string;
  purchased: boolean;
  createdAt: any;
}

interface Category {
  id: string;
  name: string;
  color: string;
  emoji: string;
}

const categories: Category[] = [
  { id: 'produce', name: 'Produce', emoji: '🍎', color: '#10b981' },
  { id: 'meat', name: 'Meat', emoji: '🥩', color: '#ef4444' },
  { id: 'dairy', name: 'Dairy', emoji: '🥛', color: '#3b82f6' },
  { id: 'other', name: 'Other', emoji: '🛒', color: '#6b7280' }
];

const commonItems = [
  { name: 'Milk', category: 'dairy' },
  { name: 'Bread', category: 'other' },
  { name: 'Eggs', category: 'dairy' },
  { name: 'Apples', category: 'produce' },
  { name: 'Chicken', category: 'meat' },
  { name: 'Bananas', category: 'produce' }
];

export default function App() {
  // Auth state
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSignUp, setIsSignUp] = useState(false);
  
  // Auth form fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  // Shopping list state
  const [items, setItems] = useState<ShoppingItem[]>([]);
  const [newItem, setNewItem] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('other');
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');

  // Listen to auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  // Listen to Firestore changes
  useEffect(() => {
    if (!user) {
      setItems([]);
      return;
    }

    const q = query(
      collection(db, 'users', user.uid, 'items'),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const itemsData: ShoppingItem[] = [];
      snapshot.forEach((doc) => {
        itemsData.push({ id: doc.id, ...doc.data() } as ShoppingItem);
      });
      setItems(itemsData);
    }, (error) => {
      console.error('Error fetching items:', error);
      Alert.alert('Error', 'Failed to load shopping list');
    });

    return unsubscribe;
  }, [user]);

  // Auth functions
  const handleSignUp = async () => {
    if (!email || !password || !name) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters');
      return;
    }

    setAuthLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(userCredential.user, { displayName: name });
      setEmail('');
      setPassword('');
      setName('');
      setConfirmPassword('');
    } catch (error: any) {
      Alert.alert('Sign Up Failed', error.message);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    setAuthLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      setEmail('');
      setPassword('');
    } catch (error: any) {
      Alert.alert('Login Failed', error.message);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error: any) {
      Alert.alert('Logout Failed', error.message);
    }
  };

  // Shopping list functions
  const addItem = async (itemName: string, category?: string) => {
    if (!itemName.trim() || !user) return;

    try {
      await addDoc(collection(db, 'users', user.uid, 'items'), {
        name: itemName.trim(),
        category: category || selectedCategory,
        purchased: false,
        createdAt: serverTimestamp()
      });
      setNewItem('');
    } catch (error: any) {
      Alert.alert('Error', 'Failed to add item');
    }
  };

  const togglePurchased = async (itemId: string, currentState: boolean) => {
    if (!user) return;

    try {
      const itemRef = doc(db, 'users', user.uid, 'items', itemId);
      await updateDoc(itemRef, { purchased: !currentState });
    } catch (error: any) {
      Alert.alert('Error', 'Failed to update item');
    }
  };

  const deleteItem = async (itemId: string) => {
    if (!user) return;

    try {
      await deleteDoc(doc(db, 'users', user.uid, 'items', itemId));
    } catch (error: any) {
      Alert.alert('Error', 'Failed to delete item');
    }
  };

  const startEdit = (item: ShoppingItem) => {
    setEditingId(item.id);
    setEditName(item.name);
  };

  const saveEdit = async () => {
    if (!editName.trim() || !user || !editingId) return;

    try {
      const itemRef = doc(db, 'users', user.uid, 'items', editingId);
      await updateDoc(itemRef, { name: editName.trim() });
      setEditingId(null);
      setEditName('');
    } catch (error: any) {
      Alert.alert('Error', 'Failed to update item');
    }
  };

  const clearPurchased = async () => {
    if (!user) return;

    try {
      const purchasedItems = items.filter(item => item.purchased);
      await Promise.all(
        purchasedItems.map(item => 
          deleteDoc(doc(db, 'users', user.uid, 'items', item.id))
        )
      );
    } catch (error: any) {
      Alert.alert('Error', 'Failed to clear items');
    }
  };

  const groupedItems = categories.map(cat => ({
    ...cat,
    items: items.filter(item => item.category === cat.id)
  })).filter(cat => cat.items.length > 0);

  const purchasedCount = items.filter(i => i.purchased).length;

  // Loading screen
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4f46e5" />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  // Login/Signup Screen
  if (!user) {
    return (
      <SafeAreaView style={styles.authContainer}>
        <StatusBar barStyle="light-content" />
        <KeyboardAvoidingView 
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.authKeyboardView}
        >
          <ScrollView contentContainerStyle={styles.authScrollView}>
            <View style={styles.authContent}>
              {/* Logo/Icon */}
              <View style={styles.logoContainer}>
                <Text style={styles.logoEmoji}>🛒</Text>
                <Text style={styles.logoTitle}>Shopping List</Text>
                <Text style={styles.logoSubtitle}>
                  {isSignUp ? 'Create your account' : 'Welcome back!'}
                </Text>
              </View>

              {/* Auth Form */}
              <View style={styles.formContainer}>
                {isSignUp && (
                  <View style={styles.inputGroup}>
                    <Text style={styles.label}>Name</Text>
                    <TextInput
                      style={styles.authInput}
                      value={name}
                      onChangeText={setName}
                      placeholder="Enter your name"
                      autoCapitalize="words"
                    />
                  </View>
                )}

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Email</Text>
                  <TextInput
                    style={styles.authInput}
                    value={email}
                    onChangeText={setEmail}
                    placeholder="Enter your email"
                    keyboardType="email-address"
                    autoCapitalize="none"
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Password</Text>
                  <TextInput
                    style={styles.authInput}
                    value={password}
                    onChangeText={setPassword}
                    placeholder="Enter your password"
                    secureTextEntry
                  />
                </View>

                {isSignUp && (
                  <View style={styles.inputGroup}>
                    <Text style={styles.label}>Confirm Password</Text>
                    <TextInput
                      style={styles.authInput}
                      value={confirmPassword}
                      onChangeText={setConfirmPassword}
                      placeholder="Confirm your password"
                      secureTextEntry
                    />
                  </View>
                )}

                <TouchableOpacity 
                  style={styles.authButton}
                  onPress={isSignUp ? handleSignUp : handleLogin}
                  disabled={authLoading}
                >
                  {authLoading ? (
                    <ActivityIndicator color="white" />
                  ) : (
                    <Text style={styles.authButtonText}>
                      {isSignUp ? 'Sign Up' : 'Login'}
                    </Text>
                  )}
                </TouchableOpacity>

                <TouchableOpacity 
                  style={styles.switchButton}
                  onPress={() => setIsSignUp(!isSignUp)}
                  disabled={authLoading}
                >
                  <Text style={styles.switchButtonText}>
                    {isSignUp 
                      ? 'Already have an account? Login' 
                      : "Don't have an account? Sign Up"}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    );
  }

  // Shopping List Screen
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      
      <ScrollView style={styles.scrollView}>
        {/* Header with Logout */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={styles.headerEmoji}>🛒</Text>
            <View>
              <Text style={styles.title}>Hi, {user.displayName || 'User'}!</Text>
              <Text style={styles.subtitle}>
                {items.length} items • {purchasedCount} purchased
              </Text>
            </View>
          </View>
          <View style={styles.headerRight}>
            {purchasedCount > 0 && (
              <TouchableOpacity onPress={clearPurchased}>
                <Text style={styles.clearButton}>Clear</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity onPress={handleLogout}>
              <Text style={styles.logoutButton}>Logout</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Add Item Form */}
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            value={newItem}
            onChangeText={setNewItem}
            placeholder="Add an item..."
            onSubmitEditing={() => addItem(newItem)}
          />
          <TouchableOpacity 
            style={styles.addButton}
            onPress={() => addItem(newItem)}
          >
            <Text style={styles.addButtonText}>+</Text>
          </TouchableOpacity>
        </View>

        {/* Category Selection */}
        <View style={styles.categoryContainer}>
          {categories.map(cat => (
            <TouchableOpacity
              key={cat.id}
              style={[
                styles.categoryButton,
                selectedCategory === cat.id && { 
                  backgroundColor: cat.color,
                  borderColor: cat.color 
                }
              ]}
              onPress={() => setSelectedCategory(cat.id)}
            >
              <Text style={styles.categoryEmoji}>{cat.emoji}</Text>
              <Text style={[
                styles.categoryText,
                selectedCategory === cat.id && styles.categoryTextActive
              ]}>
                {cat.name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Quick Add Toggle */}
        <TouchableOpacity 
          style={styles.quickAddToggle}
          onPress={() => setShowQuickAdd(!showQuickAdd)}
        >
          <Text style={styles.quickAddText}>
            ✨ {showQuickAdd ? 'Hide' : 'Show'} quick add
          </Text>
        </TouchableOpacity>

        {/* Quick Add Items */}
        {showQuickAdd && (
          <View style={styles.quickAddContainer}>
            {commonItems.map((item, idx) => (
              <TouchableOpacity
                key={idx}
                style={styles.quickAddButton}
                onPress={() => addItem(item.name, item.category)}
              >
                <Text style={styles.quickAddButtonText}>+ {item.name}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Shopping List */}
        {items.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>🛒</Text>
            <Text style={styles.emptyText}>Your shopping list is empty</Text>
            <Text style={styles.emptySubtext}>Add items above to get started</Text>
          </View>
        ) : (
          <View style={styles.listContainer}>
            {groupedItems.map(category => (
              <View key={category.id} style={styles.categoryGroup}>
                <View style={[styles.categoryHeader, { backgroundColor: category.color }]}>
                  <Text style={styles.categoryHeaderText}>
                    {category.emoji} {category.name} ({category.items.length})
                  </Text>
                </View>
                {category.items.map(item => (
                  <View key={item.id} style={styles.itemRow}>
                    {editingId === item.id ? (
                      <View style={styles.editContainer}>
                        <TextInput
                          style={styles.editInput}
                          value={editName}
                          onChangeText={setEditName}
                          onSubmitEditing={saveEdit}
                          autoFocus
                        />
                        <TouchableOpacity onPress={saveEdit} style={styles.iconButton}>
                          <Text style={styles.saveIcon}>✓</Text>
                        </TouchableOpacity>
                        <TouchableOpacity 
                          onPress={() => setEditingId(null)} 
                          style={styles.iconButton}
                        >
                          <Text style={styles.cancelIcon}>✕</Text>
                        </TouchableOpacity>
                      </View>
                    ) : (
                      <>
                        <TouchableOpacity 
                          style={styles.checkbox}
                          onPress={() => togglePurchased(item.id, item.purchased)}
                        >
                          {item.purchased && (
                            <Text style={styles.checkmark}>✓</Text>
                          )}
                        </TouchableOpacity>
                        <Text style={[
                          styles.itemName,
                          item.purchased && styles.itemNamePurchased
                        ]}>
                          {item.name}
                        </Text>
                        <TouchableOpacity 
                          onPress={() => startEdit(item)}
                          style={styles.iconButton}
                        >
                          <Text style={styles.editIcon}>✏️</Text>
                        </TouchableOpacity>
                        <TouchableOpacity 
                          onPress={() => deleteItem(item.id)}
                          style={styles.iconButton}
                        >
                          <Text style={styles.deleteIcon}>🗑️</Text>
                        </TouchableOpacity>
                      </>
                    )}
                  </View>
                ))}
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f0f9ff',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#6b7280',
  },
  authContainer: {
    flex: 1,
    backgroundColor: '#4f46e5',
  },
  authKeyboardView: {
    flex: 1,
  },
  authScrollView: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
  },
  authContent: {
    alignItems: 'center',
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logoEmoji: {
    fontSize: 80,
    marginBottom: 16,
  },
  logoTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 8,
  },
  logoSubtitle: {
    fontSize: 16,
    color: '#e0e7ff',
  },
  formContainer: {
    width: '100%',
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 24,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  authInput: {
    backgroundColor: '#f9fafb',
    borderWidth: 2,
    borderColor: '#e5e7eb',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
  },
  authButton: {
    backgroundColor: '#4f46e5',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  authButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  switchButton: {
    marginTop: 16,
    alignItems: 'center',
  },
  switchButtonText: {
    color: '#6b7280',
    fontSize: 14,
  },
  container: {
    flex: 1,
    backgroundColor: '#f0f9ff',
  },
  scrollView: {
    flex: 1,
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  headerRight: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  headerEmoji: {
    fontSize: 32,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  subtitle: {
    fontSize: 14,
    color: '#6b7280',
  },
  clearButton: {
    color: '#ef4444',
    fontWeight: '600',
    fontSize: 14,
  },
  logoutButton: {
    color: '#4f46e5',
    fontWeight: '600',
    fontSize: 14,
  },
  inputContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  input: {
    flex: 1,
    backgroundColor: 'white',
    borderWidth: 2,
    borderColor: '#e5e7eb',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
  },
  addButton: {
    backgroundColor: '#4f46e5',
    width: 50,
    height: 50,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addButtonText: {
    color: 'white',
    fontSize: 24,
    fontWeight: 'bold',
  },
  categoryContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  categoryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#e5e7eb',
    backgroundColor: 'white',
  },
  categoryEmoji: {
    fontSize: 16,
  },
  categoryText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4b5563',
  },
  categoryTextActive: {
    color: 'white',
  },
  quickAddToggle: {
    marginBottom: 12,
  },
  quickAddText: {
    color: '#4f46e5',
    fontWeight: '600',
    fontSize: 14,
  },
  quickAddContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 20,
  },
  quickAddButton: {
    backgroundColor: '#eef2ff',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  quickAddButtonText: {
    color: '#4f46e5',
    fontWeight: '600',
    fontSize: 14,
  },
  emptyState: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 48,
    alignItems: 'center',
  },
  emptyEmoji: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 18,
    color: '#6b7280',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#9ca3af',
  },
  listContainer: {
    gap: 16,
    marginBottom: 32,
  },
  categoryGroup: {
    backgroundColor: 'white',
    borderRadius: 16,
    overflow: 'hidden',
  },
  categoryHeader: {
    padding: 12,
  },
  categoryHeaderText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  checkbox: {
    width: 24,
    height: 24,
    borderWidth: 2,
    borderColor: '#d1d5db',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkmark: {
    color: '#10b981',
    fontSize: 16,
    fontWeight: 'bold',
  },
  itemName: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
    color: '#1f2937',
  },
  itemNamePurchased: {
    textDecorationLine: 'line-through',
    color: '#9ca3af',
  },
  iconButton: {
    padding: 4,
  },
  editIcon: {
    fontSize: 18,
  },
  deleteIcon: {
    fontSize: 18,
  },
  editContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  editInput: {
    flex: 1,
    borderWidth: 2,
    borderColor: '#4f46e5',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 16,
  },
  saveIcon: {
    color: '#10b981',
    fontSize: 20,
    fontWeight: 'bold',
  },
  cancelIcon: {
    color: '#6b7280',
    fontSize: 20,
    fontWeight: 'bold',
  },
});