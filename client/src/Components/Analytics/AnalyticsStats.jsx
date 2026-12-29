import SummaryCards from "./SummaryCards";
import BusinessStats from "./BusinessStats";
import RevenueChart from "./RevenueChart";
import OrderStatusChart from "./OrderStatusChart";
import TopProductsChart from "./TopProductsChart";
import LowStock from "./LowStock";
import RecentOrders from "./RecentOrders";


export default function AnalyticsStats({ analytics }) {
    console.log(analytics);
    



    return (

        <div className="flex flex-col gap-6">

            <SummaryCards summary={analytics.summary} />
            <BusinessStats stats={analytics.businessStats}/>

            <RevenueChart
                data={analytics.revenueChart}
            />  

            <div className="grid lg:grid-cols-2 gap-6">

                <OrderStatusChart
                    data={analytics.orderStatus}
                />

                <TopProductsChart
                    data={analytics.topProducts}
                />

            </div>

            <div className="grid lg:grid-cols-2 gap-6">

                <LowStock
                    data={analytics.lowStock}
                />

                <RecentOrders
                    data={analytics.recentOrders}
                />

            </div>

        </div>

    )

}