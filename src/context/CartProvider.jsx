import {useLocalStorage} from '../hooks/useLocalStorage'
import {CartContext} from './cart-context'
import {useCallback, useMemo, useState, useRef} from 'react'

export function CartProvider ({children}) {
    const [cart, setCart] = useLocalStorage('campuseats-cart', [])

    const [toastMessage, setToastMessage] = useState('')
    const [showToast, setShowToast] = useState(false)
    const toastTimerRef = useRef(null)

    const count =cart.reduce ((sum,item) => sum + (Number(item.quantity) || 0),0)
    const total = cart.reduce((sum, item) => sum + (Number(item.price) || 0) * (Number(item.quantity) || 0),0)

    const addToCart = useCallback(
        (item, vendorId, vendorName) => {
        setCart((prevCart) => {
            const existingIndex = prevCart.findIndex((i) => i.id === item.id)
            let updated

            if (existingIndex > -1) {
                updated = [...prevCart]
                updated[existingIndex] = {
                    ...updated[existingIndex], quantity:
                    updated[existingIndex].quantity + 1,
                }
            } 
        else {
            updated = [...prevCart, {...item, quantity:1, vendorId, vendorName}]
        }

    const updatedCount = updated.reduce(
        (sum,line) => sum + (Number(line.quantity) || 0),0
    )
    const itemLabel = updatedCount === 1 ? 'item' : 'items'
    setToastMessage(`${updatedCount} ${itemLabel} added to the cart`)
    setShowToast(true)

    return updated
    })

    // Reset any existing timer so rapid clicks still show the toast for a full 3 seconds
    if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current)
    }
    toastTimerRef.current = setTimeout(() => {
        setShowToast(false)
    }, 3000)
    },
    [setCart]
    )

    const changeQty = useCallback((itemId, delta) => {
        setCart ((prevCart) =>
            prevCart.map((item) => {
                if (item.id === itemId) {
                    const newQty = item.quantity + delta
                    return newQty > 0 ? {...item, quantity: newQty } : null
                }
                return item
            })
        .filter(Boolean) //remove all empty slots marked as null so only active food remain on the CartItem
        )
        },
        [setCart]
    )

    const removeFromCart = useCallback((itemId) => {
        setCart((prevCart) => prevCart.filter((item) => item.id !== itemId)) //keep every dish whose ID is not = deleted ID
    },
    [setCart]
    )

    // TODO 1: const clearCart = useCallback(...) Hint: same shape, body is
    //setCart([])
    const clearCart = useCallback(() => {
        setCart([])
    },
    [setCart]
    )

    // useMemo: a new value object only when the cart changes.
    const value = useMemo(() => ({
        cart, //the list of food that customer has order
        count, // the number of food in the order
        total,
        addToCart,
        changeQty,
        removeFromCart,
        clearCart,
        }),
        [cart,count,total,addToCart,changeQty,removeFromCart,clearCart]
    )

    return (<CartContext.Provider value = {value} >
        {children}
        {/*Floating Toast Pop-up Notification Component */}
        {showToast && (
            <div className="toast-notification">
                <span>🛒 {toastMessage}</span>
            </div>
        )}
    </CartContext.Provider>
    )
}
