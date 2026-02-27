import React, { useState, useEffect } from 'react';
import api from '../apiClient';
import { toast } from 'react-toastify';

interface User {
    id: number;
    name: string;
    email: string;
    phone: string;
    role: 'STUDENT' | 'STAFF';
    status: 'ACTIVE' | 'INACTIVE';
    password?: string;
}

const Users = () => {
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentUser, setCurrentUser] = useState<Partial<User>>({});
    const [isEditing, setIsEditing] = useState(false);
    const [filterStatus, setFilterStatus] = useState<string>('');

    const fetchUsers = async () => {
        try {
            const url = filterStatus ? `users/?status=${filterStatus}` : 'users/';
            const response = await api.get(url);
            setUsers(response.data);
            setLoading(false);
        } catch (error) {
            toast.error("Failed to load users.");
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, [filterStatus]);

    const handleDelete = async (id: number) => {
        if (window.confirm("Are you sure you want to delete this user?")) {
            try {
                await api.delete(`users/${id}/`);
                toast.success("User deleted.");
                fetchUsers();
            } catch (error) {
                toast.error("Failed to delete user.");
            }
        }
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!isEditing) {
            if (!currentUser.name || !currentUser.email || !currentUser.phone || !currentUser.password) {
                toast.error("Please fill in all required fields.");
                return;
            }
        }

        if (currentUser.phone && !/^\d{10}$/.test(currentUser.phone)) {
            toast.error("Phone number must be exactly 10 digits.");
            return;
        }

        try {
            if (isEditing && currentUser.id) {
                await api.put(`users/${currentUser.id}/`, currentUser);
                toast.success("User updated.");
            } else {
                await api.post('users/', currentUser);
                toast.success("User created.");
            }
            setIsModalOpen(false);
            setCurrentUser({});
            setIsEditing(false);
            fetchUsers();
        } catch (error: any) {
            console.error("Save User Error:", error);
            if (error.response && error.response.data) {
                const data = error.response.data;
                let msg = "";
                if (typeof data === 'string') {
                    msg = "Server returned an error. Please try again.";
                } else if (typeof data === 'object' && data !== null) {
                    Object.keys(data).forEach(key => {
                        const val = (data as any)[key];
                        const errors = Array.isArray(val) ? val.join(" ") : val;
                        msg += `${key}: ${errors}\n`;
                    });
                }
                toast.error(msg || "Error saving user.");
            } else {
                toast.error("Failed to connect to server or server error.");
            }
        }
    };

    const openEdit = (user: User) => {
        setCurrentUser(user);
        setIsEditing(true);
        setIsModalOpen(true);
    };

    const openAdd = () => {
        setCurrentUser({ role: 'STUDENT', status: 'ACTIVE' });
        setIsEditing(false);
        setIsModalOpen(true);
    };

    return (
        <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-900">User Management</h1>
                <button
                    onClick={openAdd}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded shadow"
                >
                    Add User
                </button>
            </div>

            <div className="mb-4">
                <label className="mr-2 font-bold text-gray-700">Filter Status:</label>
                <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="border border-gray-300 rounded px-2 py-1"
                >
                    <option value="">All</option>
                    <option value="ACTIVE">Active</option>
                    <option value="INACTIVE">Inactive</option>
                </select>
            </div>

            {loading ? (
                <p>Loading...</p>
            ) : (
                <div className="bg-white shadow overflow-hidden sm:rounded-lg">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {users.map((user) => (
                                <tr key={user.id}>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{user.id}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{user.name}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{user.email}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 capitalize">{user.role}</td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${user.status === 'ACTIVE' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                            {user.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                        <button onClick={() => openEdit(user)} className="text-indigo-600 hover:text-indigo-900 mr-4">Edit</button>
                                        <button onClick={() => handleDelete(user.id)} className="text-red-600 hover:text-red-900">Delete</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Modal */}
            {isModalOpen && (
                <div className="fixed z-10 inset-0 overflow-y-auto">
                    <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
                        <div className="fixed inset-0 transition-opacity" aria-hidden="true">
                            <div className="absolute inset-0 bg-gray-500 opacity-75"></div>
                        </div>
                        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
                        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
                            <form onSubmit={handleSave} className="p-6">
                                <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">{isEditing ? 'Edit User' : 'Add User'}</h3>
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Name</label>
                                        <input type="text" className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                                            value={currentUser.name || ''}
                                            onChange={e => setCurrentUser({ ...currentUser, name: e.target.value })} />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Email</label>
                                        <input type="email" className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                                            value={currentUser.email || ''}
                                            onChange={e => setCurrentUser({ ...currentUser, email: e.target.value })} />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Phone</label>
                                        <input type="text" title="10 digit phone number" className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                                            value={currentUser.phone || ''}
                                            onChange={e => setCurrentUser({ ...currentUser, phone: e.target.value })} />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Password {isEditing && '(Leave blank to keep current)'}</label>
                                        <input type="password" className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                                            value={currentUser.password || ''}
                                            onChange={e => setCurrentUser({ ...currentUser, password: e.target.value })}
                                            placeholder={isEditing ? "********" : "Required"}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Role</label>
                                        <select className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                                            value={currentUser.role || 'STUDENT'}
                                            onChange={e => setCurrentUser({ ...currentUser, role: e.target.value as any })}>
                                            <option value="STUDENT">Student</option>
                                            <option value="STAFF">Staff</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Status</label>
                                        <select className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                                            value={currentUser.status || 'ACTIVE'}
                                            onChange={e => setCurrentUser({ ...currentUser, status: e.target.value as any })}>
                                            <option value="ACTIVE">Active</option>
                                            <option value="INACTIVE">Inactive</option>
                                        </select>
                                    </div>
                                </div>
                                <div className="mt-5 sm:mt-6 sm:grid sm:grid-cols-2 sm:gap-3 sm:grid-flow-row-dense">
                                    <button type="submit" className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 sm:col-start-2 sm:text-sm">
                                        Save
                                    </button>
                                    <button type="button" onClick={() => setIsModalOpen(false)} className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 sm:mt-0 sm:col-start-1 sm:text-sm">
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Users;
