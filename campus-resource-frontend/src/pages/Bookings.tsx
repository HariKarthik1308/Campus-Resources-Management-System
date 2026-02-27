import React, { useState, useEffect } from 'react';
import api from '../apiClient';
import { toast } from 'react-toastify';

const TIME_SLOTS = [
    "09:00-11:00",
    "11:00-13:00",
    "14:00-16:00",
    "16:00-18:00"
];

const Bookings = () => {
    const [users, setUsers] = useState<any[]>([]);
    const [resources, setResources] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const [formData, setFormData] = useState({
        user: '',
        resource: '',
        booking_date: '',
        time_slot: TIME_SLOTS[0]
    });
    const [submitting, setSubmitting] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [uRes, rRes] = await Promise.all([
                    api.get('users/?status=ACTIVE'), // Only active users
                    api.get('resources/')
                ]);
                setUsers(uRes.data);
                setResources(rRes.data);
                setLoading(false);
            } catch (error) {
                toast.error("Failed to load dependency data.");
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMsg('');
        setSubmitting(true);

        try {
            await api.post('bookings/', formData);
            toast.success("Booking Successful");
            setFormData({ ...formData, booking_date: '' }); // Reset date ?
        } catch (error: any) {
            if (error.response && error.response.status === 409) {
                const msg = "⚠️ This resource is already booked for this time slot.";
                setErrorMsg(msg);
                toast.error(msg);
            } else {
                toast.error("Booking failed.");
            }
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="max-w-3xl mx-auto py-6 sm:px-6 lg:px-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-6">Create New Booking</h1>

            {errorMsg && (
                <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-4" role="alert">
                    <p className="font-bold">Conflict Error</p>
                    <p>{errorMsg}</p>
                </div>
            )}

            <div className="bg-white shadow overflow-hidden sm:rounded-lg p-6">
                {loading ? <p>Loading...</p> : (
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">User</label>
                            <select
                                required
                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                                value={formData.user}
                                onChange={e => setFormData({ ...formData, user: e.target.value })}
                            >
                                <option value="">Select User</option>
                                {users.map(u => (
                                    <option key={u.id} value={u.id}>{u.name} ({u.email})</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Resource</label>
                            <select
                                required
                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                                value={formData.resource}
                                onChange={e => setFormData({ ...formData, resource: e.target.value })}
                            >
                                <option value="">Select Resource</option>
                                {resources.map(r => (
                                    <option key={r.id} value={r.id} disabled={r.status === 'UNAVAILABLE'}>
                                        {r.name} ({r.type}) {r.status === 'UNAVAILABLE' ? '- Unavailable' : ''}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Date</label>
                            <input
                                type="date"
                                required
                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                                value={formData.booking_date}
                                onChange={e => setFormData({ ...formData, booking_date: e.target.value })}
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Time Slot</label>
                            <select
                                required
                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                                value={formData.time_slot}
                                onChange={e => setFormData({ ...formData, time_slot: e.target.value })}
                            >
                                {TIME_SLOTS.map(slot => (
                                    <option key={slot} value={slot}>{slot}</option>
                                ))}
                            </select>
                        </div>

                        <div className="pt-4">
                            <button
                                type="submit"
                                disabled={submitting}
                                className={`w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white ${submitting ? 'bg-indigo-400' : 'bg-indigo-600 hover:bg-indigo-700'} focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500`}
                            >
                                {submitting ? 'Booking...' : 'Book Resource'}
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
};

export default Bookings;
