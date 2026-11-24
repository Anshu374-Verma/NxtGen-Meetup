import React, { useEffect, useState } from "react";

function Network() {
    const [connections, setConnections] = useState([]);
    const [incomingRequests, setIncomingRequests] = useState([]);
    const [sentRequests, setSentRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const token = localStorage.getItem("token");

    const loadNetwork = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await fetch(
                "http://localhost:5000/api/connections/my-network",
                {
                    method: "GET",
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to load network");
            }

            setConnections(data.connections || []);
            setIncomingRequests(data.incomingRequests || []);
            setSentRequests(data.sentRequests || []);
        } catch (err) {
            console.error(err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const respondToRequest = async (connectionId, status) => {
        try {
            const response = await fetch(
                `http://localhost:5000/api/connections/${connectionId}/respond`,
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({ status }),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Request failed");
            }

            loadNetwork();
        } catch (err) {
            console.error(err);
            alert(err.message);
        }
    };

    useEffect(() => {
        loadNetwork();
    }, []);

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <p className="text-gray-600">Loading network...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 p-6">
            <div className="max-w-6xl mx-auto">

                <h1 className="text-3xl font-bold text-gray-800 mb-2">
                    My Network
                </h1>

                <p className="text-gray-500 mb-6">
                    Manage your connections and connection requests.
                </p>

                {error && (
                    <div className="bg-red-100 text-red-700 p-4 rounded-lg mb-6">
                        {error}
                    </div>
                )}

                {/* Incoming Requests */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 mb-6">
                    <h2 className="text-xl font-semibold text-gray-800 mb-4">
                        Connection Requests
                    </h2>

                    {incomingRequests.length === 0 ? (
                        <p className="text-gray-500">
                            No pending connection requests.
                        </p>
                    ) : (
                        <div className="space-y-4">
                            {incomingRequests.map((request) => (
                                <div
                                    key={request._id}
                                    className="flex items-center justify-between border-b border-gray-100 pb-4"
                                >
                                    <div>
                                        <h3 className="font-semibold text-gray-800">
                                            {request.requester?.name ||
                                                request.requester?.fullName ||
                                                "User"}
                                        </h3>

                                        <p className="text-sm text-gray-500">
                                            {request.requester?.branch ||
                                                request.requester?.headline ||
                                                "CollegeHub Member"}
                                        </p>
                                    </div>

                                    <div className="flex gap-2">
                                        <button
                                            onClick={() =>
                                                respondToRequest(
                                                    request._id,
                                                    "accepted"
                                                )
                                            }
                                            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                                        >
                                            Accept
                                        </button>

                                        <button
                                            onClick={() =>
                                                respondToRequest(
                                                    request._id,
                                                    "declined"
                                                )
                                            }
                                            className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
                                        >
                                            Decline
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* My Connections */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 mb-6">
                    <h2 className="text-xl font-semibold text-gray-800 mb-4">
                        My Connections ({connections.length})
                    </h2>

                    {connections.length === 0 ? (
                        <p className="text-gray-500">
                            You have no connections yet.
                        </p>
                    ) : (
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {connections.map((connection) => {
                                const person =
                                    connection.requester?._id ===
                                    localStorage.getItem("userId")
                                        ? connection.recipient
                                        : connection.requester;

                                return (
                                    <div
                                        key={connection._id}
                                        className="border border-gray-200 rounded-xl p-4"
                                    >
                                        <h3 className="font-semibold text-gray-800">
                                            {person?.name ||
                                                person?.fullName ||
                                                "User"}
                                        </h3>

                                        <p className="text-sm text-gray-500 mt-1">
                                            {person?.branch ||
                                                person?.headline ||
                                                "CollegeHub Member"}
                                        </p>

                                        <p className="text-xs text-green-600 mt-3">
                                            Connected
                                        </p>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Sent Requests */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
                    <h2 className="text-xl font-semibold text-gray-800 mb-4">
                        Sent Requests ({sentRequests.length})
                    </h2>

                    {sentRequests.length === 0 ? (
                        <p className="text-gray-500">
                            No pending sent requests.
                        </p>
                    ) : (
                        <div className="space-y-3">
                            {sentRequests.map((request) => (
                                <div
                                    key={request._id}
                                    className="flex items-center justify-between border-b border-gray-100 pb-3"
                                >
                                    <div>
                                        <h3 className="font-medium text-gray-800">
                                            {request.recipient?.name ||
                                                request.recipient?.fullName ||
                                                "User"}
                                        </h3>

                                        <p className="text-sm text-yellow-600">
                                            Pending
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default Network;