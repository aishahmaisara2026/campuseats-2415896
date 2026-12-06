import { useMyOrders } from '../hooks/useMyOrders.js'
import {OrderStatus} from '../components/OrderStatus.jsx'
import {OrderActions} from '../components/OrderActions.jsx'
import { Loading, ErrorMessage } from '../components/Status.jsx'

export function OrdersPage (){
    const {orders,loading,error} =useMyOrders()

    if (loading) return <Loading/>
    if (error) return <ErrorMessage message={error} onRetry={() => 
        window.location.reload()} />

    if (!orders || orders.length ===0 ){
        return (
            <div className="box">
                <h2>No Orders Yet</h2>
                <p>Your order history will appear here once you checkout.</p>
            </div>
        )
    }

    return (
        <section>
            <h2 className="section-title">My orders</h2>
            <p className="muted">Status updates appear here live.</p>
            <ul className="orders-list"
            style={{ listStyle: 'none', padding: 0 }}>
                {orders.map((order) => (
                <li key={order.id} className="card order-card">
                    <h3 className="order-card h3">{order.vendorName} · pickup {order.pickupTime}</h3>
                    <p className="muted">{order.items.map((i) => `${i.qty}x ${i.name}`).join(', ')}</p>
                    <p className="muted">
                        Placed {order.createdAt ? order.createdAt.toDate().toLocaleString('en-MY') : 'just now'}
                    </p>
                    <p className="price">Total: RM {order.total.toFixed(2)}</p>
                    <OrderStatus status={order.status} />
                    {order.status === 'Received' && <OrderActions order={order} />}
                </li>
            ))}
        </ul>
        </section>
    )
}

export default OrdersPage