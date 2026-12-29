export default function RecentOrders({ data }) {

    return (

        <div className="bg-[#13131a] border border-white/10 rounded-2xl p-6">

            <h2 className="font-bold text-lg mb-5">
                Recent Orders
            </h2>

            <div className="space-y-3">

                {data.length === 0 ? (

                    <p className="text-gray-500">
                        No Recent Orders
                    </p>

                ) : (

                    data.map(order => (

                        <div
                            key={order._id}
                            className="flex justify-between items-center bg-[#0a0a0f] rounded-xl px-4 py-3"
                        >

                            <div>

                                <p className="font-semibold">
                                    {order.userId?.name}
                                </p>

                                <p className="text-xs text-gray-500">
                                    {new Date(order.createdAt).toLocaleDateString()}
                                </p>

                            </div>

                            <div className="text-right">

                                <p className="text-orange-500 font-bold">
                                    ₹{order.totalAmount}
                                </p>

                                <span
                                    className={`text-xs px-2 py-1 rounded-full ${
                                        order.status === "delivered"
                                            ? "bg-green-500/20 text-green-400"
                                            : order.status === "pending"
                                            ? "bg-yellow-500/20 text-yellow-400"
                                            : "bg-blue-500/20 text-blue-400"
                                    }`}
                                >
                                    {order.status}
                                </span>

                            </div>

                        </div>

                    ))

                )}

            </div>

        </div>

    );

}