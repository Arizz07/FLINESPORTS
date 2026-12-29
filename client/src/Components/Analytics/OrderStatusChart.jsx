import {
    ResponsiveContainer,
    PieChart,
    Pie,
    Tooltip,
    Cell,
    Legend
} from "recharts";

const COLORS = [
    "#22c55e",
    "#3b82f6",
    "#f97316",
    "#a855f7",
    "#ef4444"
];

export default function OrderStatusChart({ data }) {

    return (

        <div className="bg-[#13131a] border border-white/10 rounded-2xl p-6">

            <h2 className="font-bold text-lg mb-6">
                Order Status
            </h2>

            <div className="h-72">

                <ResponsiveContainer>

                    <PieChart>

                        <Pie
                            data={data}
                            dataKey="count"
                            nameKey="status"
                            outerRadius={90}
                            label
                        >

                            {data.map((item, index) => (
                                <Cell
                                    key={index}
                                    fill={COLORS[index % COLORS.length]}
                                />
                            ))}

                        </Pie>

                        <Tooltip />

                        <Legend />

                    </PieChart>

                </ResponsiveContainer>

            </div>

        </div>

    );

}