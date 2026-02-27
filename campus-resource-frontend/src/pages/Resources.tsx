import React, { useState, useEffect } from 'react';
import api from '../apiClient';
import { toast } from 'react-toastify';

interface Resource {
    id: number;
    name: string;
    type: string;
    capacity: number;
    status: 'AVAILABLE' | 'UNAVAILABLE';
}

const Resources = () => {
    const [resources, setResources] = useState<Resource[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentResource, setCurrentResource] = useState<Partial<Resource>>({});
    const [isEditing, setIsEditing] = useState(false);

    const fetchResources = async () => {
        try {
            const response = await api.get('resources/');
            setResources(response.data);
            setLoading(false);
        } catch (error) {
            toast.error("Failed to load resources.");
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchResources();
    }, []);

    const handleDelete = async (id: number) => {
        if (window.confirm("Delete this resource?")) {
            try {
                await api.delete(`resources/${id}/`);
                toast.success("Resource deleted.");
                fetchResources();
            } catch (error: any) {
                const msg = error.response?.data?.error || "Failed to delete resource.";
                toast.error(msg);
            }
        }
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (isEditing && currentResource.id) {
                await api.put(`resources/${currentResource.id}/`, currentResource);
                toast.success("Resource updated.");
            } else {
                await api.post('resources/', currentResource);
                toast.success("Resource created.");
            }
            setIsModalOpen(false);
            setCurrentResource({});
            fetchResources();
        } catch (error: any) {
            const msg = error.response?.data ? JSON.stringify(error.response.data) : "Error saving resource.";
            toast.error(msg);
        }
    };

    const openEdit = (res: Resource) => {
        setCurrentResource(res);
        setIsEditing(true);
        setIsModalOpen(true);
    };

    const openAdd = () => {
        setCurrentResource({ type: 'CLASSROOM', status: 'AVAILABLE', capacity: 30 });
        setIsEditing(false);
        setIsModalOpen(true);
    };

    return (
        <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-900">Resource Management</h1>
                <button
                    onClick={openAdd}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded shadow"
                >
                    Add Resource
                </button>
            </div>

            {loading ? <p>Loading...</p> : (
                <div className="bg-white shadow overflow-hidden sm:rounded-lg">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Capacity</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {resources.map((res) => (
                                <tr key={res.id}>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{res.name}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 capitalize">{res.type}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{res.capacity}</td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${res.status === 'AVAILABLE' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                            {res.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                        <button onClick={() => openEdit(res)} className="text-indigo-600 hover:text-indigo-900 mr-4">Edit</button>
                                        <button onClick={() => handleDelete(res.id)} className="text-red-600 hover:text-red-900">Delete</button>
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
                        <div className="fixed inset-0 transition-opacity" aria-hidden="true"><div className="absolute inset-0 bg-gray-500 opacity-75"></div></div>
                        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
                        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
                            <form onSubmit={handleSave} className="p-6">
                                <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">{isEditing ? 'Edit Resource' : 'Add Resource'}</h3>
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Name</label>
                                        <input type="text" required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                                            value={currentResource.name || ''}
                                            onChange={e => setCurrentResource({ ...currentResource, name: e.target.value })} />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Type</label>
                                        <select className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                                            value={currentResource.type || 'CLASSROOM'}
                                            onChange={e => setCurrentResource({ ...currentResource, type: e.target.value })}>
                                            <option value="LAB">Lab</option>
                                            <option value="CLASSROOM">Classroom</option>
                                            <option value="EVENT_HALL">Event Hall</option>
                                            <option value="AUDITORIUM">Auditorium</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Capacity</label>
                                        <input type="number" min="1" required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                                            value={currentResource.capacity || ''}
                                            onChange={e => setCurrentResource({ ...currentResource, capacity: parseInt(e.target.value) })} />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Status</label>
                                        <select className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                                            value={currentResource.status || 'AVAILABLE'}
                                            onChange={e => setCurrentResource({ ...currentResource, status: e.target.value as any })}>
                                            <option value="AVAILABLE">Available</option>
                                            <option value="UNAVAILABLE">Unavailable</option>
                                        </select>
                                    </div>
                                </div>
                                <div className="mt-5 sm:mt-6 sm:grid sm:grid-cols-2 sm:gap-3 sm:grid-flow-row-dense">
                                    <button type="submit" className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 sm:col-start-2 sm:text-sm">Save</button>
                                    <button type="button" onClick={() => setIsModalOpen(false)} className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 sm:mt-0 sm:col-start-1 sm:text-sm">Cancel</button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Resources;
