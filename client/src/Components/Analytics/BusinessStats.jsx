import React from 'react'

function BusinessStats({stats}) {

    

     const cards = [

        {
            title: "Today's Revenue",
            value: `₹${stats.todayRevenue?.toLocaleString() || 0}`,
            icon: "💵"
        },

        {
            title: "This Month",
            value: `₹${stats.monthRevenue?.toLocaleString() || 0}`,
            icon: "📅"
        },

        {
            title: "Avg Order",
            value: `₹${stats.averageOrderValue?.toLocaleString() || 0}`,
            icon: "🛒"
        },

        {
            title: "Paid Orders",
            value: stats.paidOrders || 0,
            icon: "💳"
        }

    ];

  return (

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">

            {cards.map(card => (

                <div
                    key={card.title}
                    className="bg-[#13131a] border border-white/10 rounded-2xl p-5"
                >

                    <p className="text-3xl">

                        {card.icon}

                    </p>

                    <h2 className="text-2xl font-bold mt-3">

                        {card.value}

                    </h2>

                    <p className="text-gray-400 text-sm mt-2">

                        {card.title}

                    </p>

                </div>

            ))}

        </div>

    );

}

export default BusinessStats
