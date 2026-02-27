import { useEffect, useState } from 'react';
import api from '../apiClient';
import { toast } from 'react-toastify';


const Admin = () => {
    const [bookings, setBookings] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchPending = async () => {
        try {
            const res = await api.get('bookings/?status=PENDING');
            setBookings(res.data);
            setLoading(false);
        } catch (error) {
            toast.error("Failed to fetch pending bookings.");
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPending();
    }, []);

    const handleApprove = async (booking: any) => {
        try {
            await api.patch(`bookings/${booking.id}/approve/`);
            toast.success(`Booking for ${booking.resource_name} approved.`);
            fetchPending();
        } catch (error: any) {
            if (error.response?.status === 409) {
                toast.error("⚠️ Conflict: This slot is already booked confirmed!");
            } else {
                toast.error("Failed to approve.");
            }
        }
    };

    const handleReject = async (id: number) => {
        if (!window.confirm("Reject this booking?")) return;
        try {
            await api.patch(`bookings/${id}/reject/`);
            toast.success("Booking rejected.");
            fetchPending();
        } catch (error) {
            toast.error("Failed to reject.");
        }
    };

    return (
        <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-6">Admin Approval</h1>

            {loading ? <p>Loading...</p> : bookings.length === 0 ? (
                <p className="text-gray-500">No pending bookings.</p>
            ) : (
                <div className="bg-white shadow overflow-hidden sm:rounded-lg">
                    <ul className="divide-y divide-gray-200">
                        {bookings.map((booking) => (
                            <li key={booking.id} className="px-6 py-4">
                                <div className="flex items-center justify-between">
                                    <div className="text-sm font-medium text-indigo-600 truncate">
                                        {booking.resource_name}
                                    </div>
                                    <div className="ml-2 flex-shrink-0 flex">
                                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800">
                                            {booking.status}
                                        </span>
                                    </div>
                                </div>
                                <div className="mt-2 sm:flex sm:justify-between">
                                    <div className="sm:flex">
                                        <p className="flex items-center text-sm text-gray-500 mr-6">
                                            User: {booking.user_name}
                                        </p>
                                        <p className="mt-2 flex items-center text-sm text-gray-500 sm:mt-0 sm:ml-6">
                                            Date: {booking.booking_date}
                                        </p>
                                        <p className="mt-2 flex items-center text-sm text-gray-500 sm:mt-0 sm:ml-6">
                                            Time: {booking.time_slot}
                                        </p>
                                    </div>
                                    <div className="mt-2 flex items-center text-sm sm:mt-0">
                                        <button onClick={() => handleApprove(booking)} className="font-medium text-green-600 hover:text-green-500 mr-4">
                                            Approve
                                        </button>
                                        <button onClick={() => handleReject(booking.id)} className="font-medium text-red-600 hover:text-red-500">
                                            Reject
                                        </button>
                                    </div>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
};

export default Admin;
