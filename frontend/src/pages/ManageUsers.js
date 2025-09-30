import { useEffect, useState } from 'react'
import { FaEdit, FaTrash } from 'react-icons/fa'
import './ManageUsers.css'

export default function ManageUsers({ adminEmail }) {
  const [users, setUsers]         = useState([])
  const [loading, setLoading]     = useState(true)
  const [error, setError]         = useState('')
  const [editingUser, setEditingUser] = useState(null)

  // 1. Fetch the list, unwrapping $values if needed
  useEffect(() => {
    async function fetchUsers() {
      try {
        const res  = await fetch(
          'http://localhost:5080/api/auth/all-users',
          { headers: { 'X-Admin-Email': adminEmail } }
        )
        const data = await res.json()
        const list = Array.isArray(data)
          ? data
          : Array.isArray(data.$values)
          ? data.$values
          : []
        setUsers(list)
      } catch {
        setError('Failed to fetch users.')
      } finally {
        setLoading(false)
      }
    }
    fetchUsers()
  }, [adminEmail])

  // 2. Delete handler
  async function handleDelete(email) {
    if (!window.confirm(`Really delete ${email}?`)) return

    try {
      const res = await fetch(
        `http://localhost:5080/api/auth/delete-user?email=${encodeURIComponent(
          email
        )}`,
        {
          method: 'DELETE',
          headers: { 'X-Admin-Email': adminEmail }
        }
      )
      if (!res.ok) throw new Error('Delete failed')
      // remove from state
      setUsers((u) => u.filter((e) => e !== email))
    } catch (err) {
      console.error(err)
      alert('Could not delete user.')
    }
  }

  // 3. Edit handler (using prompt for demo; swap in a modal as needed)
  async function handleEdit(oldEmail) {
    const newEmail = prompt('Update email for', oldEmail)
    if (!newEmail || newEmail === oldEmail) return

    try {
      const res = await fetch(
        'http://localhost:5080/api/auth/update-user',
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'X-Admin-Email': adminEmail
          },
          body: JSON.stringify({ oldEmail, newEmail })
        }
      )
      if (!res.ok) throw new Error('Update failed')
      // update state
      setUsers((u) =>
        u.map((e) => (e === oldEmail ? newEmail : e))
      )
    } catch (err) {
      console.error(err)
      alert('Could not update user.')
    }
  }

  if (loading) return <div className="loading">Loading users…</div>
  if (error)   return <div className="error">{error}</div>

  return (
    <div className="user-list-card">
      <header className="card-header">
        <h2>All Users & Admins</h2>
      </header>

      <table className="user-table">
        <thead>
          <tr>
            <th>Email</th>
            <th className="actions-col">Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map((email) => (
            <tr key={email}>
              <td>{email}</td>
              <td className="actions-col">
                <button
                  onClick={() => handleEdit(email)}
                  className="icon-btn edit"
                >
                  <FaEdit />
                </button>
                <button
                  onClick={() => handleDelete(email)}
                  className="icon-btn delete"
                >
                  <FaTrash />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}