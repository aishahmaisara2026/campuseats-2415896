import {collection, doc, onSnapshot, query, where, writeBatch, 
    serverTimestamp, addDoc, setDoc, updateDoc, deleteDoc} from 'firebase/firestore'
import {db} from '../firebase.js'

// Every subscribe function returns an unsubscribe function for useEffect cleanup.

const list = (s) => s.docs.map((d) => ({ id: d.id, ...d.data() }))

// Students only see approved stalls (and the rules only allow that query).
/* For the whole vendor that exist*/
export function subscribeToVendors(onData, onError) {
    // TODO 2: const q = query(collection(db, 'vendors'), where(...)) approved must be true
    const q = query(collection(db, 'vendors'), where('approved', '==', true))
    return onSnapshot (
        q, (s) => onData(list(s)), onError)
}

export function subscribeToMyVendor(uid, onData, onError){
    const q = query(collection (db, 'vendors'), where('ownerUid', '==', uid))
    return onSnapshot (q, (s) => onData(list(s)[0] ?? null), onError)
}

export function subscribeToPendingVendors ( onData, onError) {
    const q = query(collection (db, 'vendors'), where('approved', '==', false))
    return onSnapshot (q, (s) => onData(list(s)), onError) 
}

export function applyAsVendor(user, {name, location, openHours}) {
    return addDoc( collection (db, 'vendors'), {
        name, location, openHours,
        isOpen: false,
        approved: false,
        ownerUid: user.uid,
        createdAt: serverTimestamp(),
    })
}

// Approve the stall AND make its owner a vendor: both or neither.
export async function approveVendor(vendor){
  const batch = writeBatch(db)
  batch.update(doc(db, 'vendors', vendor.id), { approved: true })
  batch.update(doc(db, 'users', vendor.ownerUid), { role: 'vendor' })
  await batch.commit()
}

export const setVendorOpen = (vendorId, isOpen) =>
    updateDoc(doc(db, 'vendors', vendorId), {isOpen})

export async function addMenuItem (vendorId, item) {
    const ref = doc(collection(db, 'vendors', vendorId, 'menu'))
    await setDoc(ref, {
        ...item,
        tags: item.tags ?? [],
        photoUrl: item.photoUrl || null,
        available: true,
    })
}

export const setItemAvailable = (vendorId, itemId, available) =>
    updateDoc(doc(db, 'vendors', vendorId, 'menu', itemId), {available})

export const deleteMenuItem = (vendorId, itemId) =>
    deleteDoc(doc(db, 'vendors', vendorId, 'menu', itemId))

export async function updateMenuItem(vendorId, itemId, patch) {
  await updateDoc(doc(db, 'vendors', vendorId, 'menu', itemId), patch)
}

/* For one specific vendor*/
export function subscribeToVendor(vendorId, onData, onError) {
    return onSnapshot(
        doc(db, 'vendors', vendorId), (snap) => onData(snap.exists() ? 
    {id: snap.id, ...snap.data()}:null),onError,
    )
}

/* Menus are a subcollection: vendors/{vendorId}/menu/{itemId}
export function subscribeToMenu(vendorId, onData, onError) {
TODO 1: copy subscribeToVendors, but listen to collection(db, 'vendors',
vendorId, 'menu')
Hint: map each doc to ({ id: d.id, vendorId, ...d.data() }) so the cart knows
the vendor.*/
export function subscribeToMenu (vendorId, onData, onError) {
  return onSnapshot(
    collection(db, 'vendors', vendorId, 'menu'),
    (snapshot) =>
      onData(snapshot.docs.map((d) => ({ id: d.id, vendorId, ...d.data() }))),
    onError
  )
}

export function subscribeToFilteredMenu(vendorId, selectedTags, onData, onError) {
  const menuRef = collection(db, 'vendors', vendorId, 'menu')
  const q =
    Array.isArray(selectedTags) && selectedTags.length > 0
      ? query(menuRef, where('tags', 'array-contains-any', selectedTags.slice(0, 10)))
      : menuRef

  return onSnapshot(
    q,
    (snapshot) =>
      onData(snapshot.docs.map((d) => ({ id: d.id, vendorId, ...d.data() }))),
    onError
  )
}

/* One-off: copy public/api/vendors.json into Firestore. A batch writes all or
nothing.*/

export async function seedDemoData(vendors) {
    const batch = writeBatch(db)
    for(const {menu, id, ...vendor} of vendors) {
        batch.set(doc(db, 'vendors', id), {
            ...vendor,
            approved: true,
            ownerUid: null,})
            for (const { id: itemId, ...item} of menu) {
                batch.set(doc(db, 'vendors', id, 'menu', itemId), item)
        }
    }
    await batch.commit()
}