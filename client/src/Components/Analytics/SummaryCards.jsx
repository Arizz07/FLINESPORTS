export default function SummaryCards({ summary }) {

    const cards = [
        {
            title: "Revenue",
            value: `₹${summary.totalRevenue?.toLocaleString() || 0}`,
            icon: "💰",
            color: "from-green-500/20 to-green-500/5",
            border: "border-green-500/20"
        },
        {
            title: "Orders",
            value: summary.totalOrders || 0,
            icon: "📦",
            color: "from-blue-500/20 to-blue-500/5",
            border: "border-blue-500/20"
        },
        {
            title: "Users",
            value: summary.totalUsers || 0,
            icon: "👥",
            color: "from-purple-500/20 to-purple-500/5",
            border: "border-purple-500/20"
        },
        {
            title: "Products",
            value: summary.totalProducts || 0,
            icon: "🏆",
            color: "from-orange-500/20 to-orange-500/5",
            border: "border-orange-500/20"
        }
    ];

    return (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {cards.map(card => (
                <div
                    key={card.title}
                    className={`bg-gradient-to-br ${card.color} border ${card.border} rounded-2xl p-5`}
                >
                    <p className="text-3xl mb-3">{card.icon}</p>

                    <h2 className="text-2xl font-bold">
                        {card.value}
                    </h2>

                    <p className="text-gray-400 text-sm mt-1">
                        {card.title}
                    </p>
                </div>
            ))}
        </div>
    );
}