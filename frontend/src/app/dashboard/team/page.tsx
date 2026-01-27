'use client';

import { useEffect, useState } from 'react';
import { fetchTeamMembers, updateTeamMember, TeamMember } from '@/lib/api';
import { PencilIcon, CheckIcon, XMarkIcon } from '@heroicons/react/24/outline';

export default function TeamPage() {
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValues, setEditValues] = useState<Partial<TeamMember>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadMembers();
  }, []);

  async function loadMembers() {
    try {
      const data = await fetchTeamMembers();
      setMembers(data);
    } catch (err) {
      setError('Failed to load team members');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  function startEditing(member: TeamMember) {
    setEditingId(member.id);
    setEditValues({
      first_name: member.first_name,
      last_name: member.last_name,
      email: member.email,
      phone_number: member.phone_number,
      wage: member.wage,
    });
  }

  function cancelEditing() {
    setEditingId(null);
    setEditValues({});
  }

  async function saveChanges(memberId: string) {
    setSaving(true);
    try {
      const updated = await updateTeamMember(memberId, editValues);
      setMembers(members.map((m) => (m.id === memberId ? updated : m)));
      setEditingId(null);
      setEditValues({});
    } catch (err) {
      console.error(err);
      alert('Failed to save changes');
    } finally {
      setSaving(false);
    }
  }

  const formatWage = (cents: number | null) => {
    if (cents === null || cents === undefined) return '—';
    return `$${(cents / 100).toFixed(2)}/hr`;
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto">
        <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900">Team</h1>
        <div className="mt-6 bg-white rounded-lg shadow p-8">
          <div className="animate-pulse space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-12 bg-gray-200 rounded" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900">Team</h1>
          <p className="mt-1 text-sm text-gray-600">{members.length} team members</p>
        </div>
      </div>

      {error && (
        <div className="mt-6 rounded-lg bg-red-50 p-4 text-red-600 text-sm">{error}</div>
      )}

      <div className="mt-6 bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Name
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Email
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Phone
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Wage
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {members.map((member) => (
                <tr key={member.id} className="hover:bg-gray-50">
                  {editingId === member.id ? (
                    <>
                      <td className="px-4 py-3">
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={editValues.first_name || ''}
                            onChange={(e) =>
                              setEditValues({ ...editValues, first_name: e.target.value })
                            }
                            className="w-24 px-2 py-1 text-sm border rounded focus:outline-none focus:ring-1 focus:ring-primary-500"
                            placeholder="First"
                          />
                          <input
                            type="text"
                            value={editValues.last_name || ''}
                            onChange={(e) =>
                              setEditValues({ ...editValues, last_name: e.target.value })
                            }
                            className="w-24 px-2 py-1 text-sm border rounded focus:outline-none focus:ring-1 focus:ring-primary-500"
                            placeholder="Last"
                          />
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="email"
                          value={editValues.email || ''}
                          onChange={(e) =>
                            setEditValues({ ...editValues, email: e.target.value })
                          }
                          className="w-full px-2 py-1 text-sm border rounded focus:outline-none focus:ring-1 focus:ring-primary-500"
                          placeholder="Email"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="text"
                          value={editValues.phone_number || ''}
                          onChange={(e) =>
                            setEditValues({ ...editValues, phone_number: e.target.value })
                          }
                          className="w-32 px-2 py-1 text-sm border rounded focus:outline-none focus:ring-1 focus:ring-primary-500"
                          placeholder="Phone"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                            member.status === 'ACTIVE'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}
                        >
                          {member.status}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center">
                          <span className="text-gray-500 mr-1">$</span>
                          <input
                            type="number"
                            step="0.01"
                            value={editValues.wage !== null && editValues.wage !== undefined ? editValues.wage / 100 : ''}
                            onChange={(e) =>
                              setEditValues({
                                ...editValues,
                                wage: e.target.value ? Math.round(parseFloat(e.target.value) * 100) : null,
                              })
                            }
                            className="w-20 px-2 py-1 text-sm border rounded focus:outline-none focus:ring-1 focus:ring-primary-500"
                            placeholder="0.00"
                          />
                          <span className="text-gray-500 ml-1">/hr</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => saveChanges(member.id)}
                            disabled={saving}
                            className="p-1 text-green-600 hover:text-green-800 disabled:opacity-50"
                          >
                            <CheckIcon className="h-5 w-5" />
                          </button>
                          <button
                            onClick={cancelEditing}
                            disabled={saving}
                            className="p-1 text-red-600 hover:text-red-800 disabled:opacity-50"
                          >
                            <XMarkIcon className="h-5 w-5" />
                          </button>
                        </div>
                      </td>
                    </>
                  ) : (
                    <>
                      <td className="px-4 py-3 text-sm font-medium text-gray-900">
                        {member.first_name} {member.last_name}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">{member.email || '—'}</td>
                      <td className="px-4 py-3 text-sm text-gray-600">{member.phone_number || '—'}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                            member.status === 'ACTIVE'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}
                        >
                          {member.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">{formatWage(member.wage)}</td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => startEditing(member)}
                          className="p-1 text-gray-400 hover:text-primary-600"
                        >
                          <PencilIcon className="h-5 w-5" />
                        </button>
                      </td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
