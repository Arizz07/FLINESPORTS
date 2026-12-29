import {
    ResponsiveContainer,
    LineChart,
    Line,
    XAxis,
    YAxis,
    Tooltip,
    CartesianGrid
} from "recharts";

const formatCurrency = (value) => {
    if (value >= 100000) return `₹${(value / 100000).toFixed(1)}L`;
    if (value >= 1000) return `₹${(value / 1000).toFixed(1)}K`;
    return `₹${value}`;
};

export default function RevenueChart({ data }) {
    return (
        <div className="bg-[#13131a] border border-white/10 rounded-2xl p-6">

            <h2 className="font-bold text-lg mb-6">
                Revenue Last 7 Days
            </h2>

            <div className="h-80">

                <ResponsiveContainer>

                    <LineChart data={data}>

                        <CartesianGrid stroke="#333" strokeDasharray="3 3" />

                        <XAxis dataKey="date" stroke="#aaa" />

                        <YAxis
                            stroke="#aaa"
                            tickFormatter={formatCurrency}
                        />

                        <Tooltip
                            formatter={(value) => formatCurrency(value)}
                        />

                        <Line
                            type="monotone"
                            dataKey="revenue"
                            stroke="#f97316"
                            strokeWidth={3}
                            dot={{ r: 5 }}
                        />

                    </LineChart>

                </ResponsiveContainer>

            </div>

        </div>
    );
}