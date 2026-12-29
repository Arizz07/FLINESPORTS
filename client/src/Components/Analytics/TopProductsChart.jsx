import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    CartesianGrid
} from "recharts";

export default function TopProductsChart({ data }) {

    return (

        <div className="bg-[#13131a] border border-white/10 rounded-2xl p-6">

            <h2 className="font-bold text-lg mb-6">
                Top Selling Products
            </h2>

            <div className="h-72">

                <ResponsiveContainer>

                    <BarChart data={data}>

                        <CartesianGrid stroke="#333" strokeDasharray="3 3" />

                        <XAxis dataKey="pr_name" stroke="#aaa" />

                        <YAxis stroke="#aaa" />

                        <Tooltip />

                        <Bar
                            dataKey="salesCount"
                            fill="#f97316"
                            radius={[8, 8, 0, 0]}
                        />

                    </BarChart>

                </ResponsiveContainer>

            </div>

        </div>

    );

}