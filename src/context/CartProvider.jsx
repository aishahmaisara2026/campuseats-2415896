import {useLocalStorage} from '../hooks/useLocalStorage'
import {CartContext} from './cart-context'
import {useState} from 'react'

export function CartProvider ({children}) {
    const [cart, setCart] = useLocalStorage('campuseats-cart', [])

    const [toastMessage, setToastMessage] = useState('')
    const [showToast, setShowToast] = useState(false)

    const count =cart.reduce ((sum,item) => sum + item.quantity, 0)
    const total = cart.reduce((sum, item) => sum + (Number(item.price) || 0) * (Number(item.quantity) || 0),0)

    const addToCart = (item, vendorId, vendorName) => {

        const updatedCount = count + 1

        setCart((prevCart) => {
            const existingIndex = prevCart.findIndex((i) => i.id === item.id)
            if (existingIndex > -1) {
                const updated = [...prevCart]
                updated[existingIndex] = {
                    ...updated[existingIndex], quantity:
                    updated[existingIndex].quantity + 1}
                return updated
            } else {
                return [...prevCart, {...item, quantity:1, vendorId, vendorName}]
            }
        })

        //Toast message 
        const itemLabel = updatedCount === 1 ? 'item' : 'items' //if item is 1 than= item if 2/more = items
        setToastMessage(`${updatedCount} ${itemLabel} added to the cart`)
        setShowToast(true)

        // Automatically hide toast after 3 seconds
        setTimeout(() => {
            setShowToast(false)
        }, 
        3000)
    }

        const changeQty = (itemId, delta) => {
            setCart ((prevCart) =>
            prevCart.map((item) => {
                if (item.id == itemId) {
                    const newQty = item.quantity + delta
                    return newQty > 0 ? {...item, quantity: newQty } : null
                }
                return item
            })
        .filter(Boolean) //remove all empty slots marked as null so only active food remain on the CartItem
        )
        }
        const removeFromCart = (itemId) => {
            setCart((prevCart) => prevCart.filter((item) => item.id !== itemId)) //keep every dish whose ID is not = deleted ID
        }

        function clearCart() {
            setCart([])
        }

        const value = {
            cart, //the list of food that customer has order
            count, // the number of food in the order
            total,
            addToCart,
            changeQty,
            removeFromCart,
            clearCart,
        }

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
