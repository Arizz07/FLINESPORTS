export default function LowStock({ data }) {

    return (

        <div className="bg-[#13131a] border border-white/10 rounded-2xl p-6">

            <h2 className="font-bold text-lg mb-5">
                Low Stock Products
            </h2>

            <div className="space-y-3">

                {data.length === 0 ? (

                    <p className="text-gray-500">
                        No low stock products 🎉
                    </p>

                ) : (

                    data.map(product => (

                        <div
                            key={product._id}
                            className="flex justify-between items-center bg-[#0a0a0f] rounded-xl px-4 py-3"
                        >

                            <div>

                                <p className="font-semibold">
                                    {product.pr_name}
                                </p>

                                <p className="text-xs text-gray-500">
                                    Remaining Stock
                                </p>

                            </div>

                            <span className="text-red-500 font-bold">
                                {product.stock}
                            </span>

                        </div>

                    ))

                )}

            </div>

        </div>

    );

}