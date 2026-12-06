import { useSubscription } from '../hooks/useSubscription.js'
import { subscribeToVendorOrders, updateOrderStatus, STATUS } from '../services/orders.js'

function VendorOrders ({ownerUid}) {
    const {data: orders } = useSubscription(subscribeToVendorOrders, [ownerUid], [])
    const active = orders.filter((o) => o.status !== 'Collected')
    return (
        <div className="card order-card">
            <h3>Incoming orders ({active.length})</h3>
            {active.length === 0 ? (
            <p className="muted">No incoming orders right now.</p>
            ) : (
            <ul className="dashboard-list">
                {active.map((order) => {
                    // TODO 3: const next = the status AFTER order.status in STATUSES
                    // Hint: STATUSES[STATUSES.indexOf(order.status) + 1]
                    const next = STATUS[STATUS.indexOf(order.status) +1]

                    return (
                        <li key={order.id} className="dashboard-order-row">
                            <div className="order-customer">
                                <strong>{order.studentName}</strong>
                                <span className="muted"> · {order.pickupTime}</span>
                            </div>

                            <div className="order-dishes">
                                {order.items.map((i) => `${i.qty}x ${i.name}`).join(', ')}
                            </div>

                            <div className="order-actions-group">
                                <span className="status-pill">{order.status}</span>
                                {next && (
                                    <button
                                        className="btn btn-small"
                                        onClick={() => updateOrderStatus(order.id, next)}
                                    >
                                        Mark {next}
                                    </button>
                                )}
                            </div>
                        </li>
                    )
                })}
            </ul>
            )}
        </div>
    )
}

export default VendorOrders