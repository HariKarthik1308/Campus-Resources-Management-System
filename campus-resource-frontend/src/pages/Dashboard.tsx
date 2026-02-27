import { useEffect, useState } from 'react';
import api from '../apiClient';
import { toast } from 'react-toastify';

interface DashboardStats {
    users: number;
    resources: number;
    bookings: number;
    pendingBookings: number;
}

const Dashboard = () => {
    const [stats, setStats] = useState<DashboardStats>({
        users: 0,
        resources: 0,
        bookings: 0,
        pendingBookings: 0,
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                // Fetch data in parallel
                const [usersRes, resourcesRes, bookingsRes] = await Promise.all([
                    api.get('users/'),
                    api.get('resources/'),
                    api.get('bookings/')
                ]);

                // Calculate stats
                const userCount = usersRes.data.length;
                const resourceCount = resourcesRes.data.length;
                const bookingCount = bookingsRes.data.length;
                const pendingCount = bookingsRes.data.filter((b: any) => b.status === 'PENDING').length;

                setStats({
                    users: userCount,
                    resources: resourceCount,
                    bookings: bookingCount,
                    pendingBookings: pendingCount,
                });
                setLoading(false);
            } catch (error) {
                console.error("Error loading dashboard stats", error);
                toast.error("Failed to load dashboard statistics.");
                setLoading(false);
            }
        };

        fetchStats();
    }, []);

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    const cards = [
        { name: 'Total Users', value: stats.users, icon: 'UsersIcon', bg: 'bg-blue-500' },
        { name: 'Total Resources', value: stats.resources, icon: 'CubeIcon', bg: 'bg-green-500' },
        { name: 'Total Bookings', value: stats.bookings, icon: 'CalendarIcon', bg: 'bg-purple-500' },
        { name: 'Pending Bookings', value: stats.pendingBookings, icon: 'ClockIcon', bg: 'bg-yellow-500' },
    ];

    return (
        <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-6">Dashboard</h1>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {cards.map((card) => (
                    <div key={card.name} className="bg-white overflow-hidden shadow rounded-lg hover:shadow-lg transition-shadow duration-300">
                        <div className="p-5">
                            <div className="flex items-center">
                                <div className={`flex-shrink-0 rounded-md p-3 ${card.bg} bg-opacity-75`}>
                                    {/* Simplified Icon handling for MVP */}
                                    <span className="text-white text-2xl font-bold">#</span>
                                </div>
                                <div className="ml-5 w-0 flex-1">
                                    <dl>
                                        <dt className="text-sm font-medium text-gray-500 truncate">{card.name}</dt>
                                        <dd className="text-lg font-medium text-gray-900">{card.value}</dd>
                                    </dl>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Dashboard;
