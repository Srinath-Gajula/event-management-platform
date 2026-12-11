import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import api from '../services/api'

function RegistrationFormBuilder() {
  const { eventId } = useParams()

  const [fields, setFields] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [newField, setNewField] = useState({
  label: '',
  field_type: 'short_text',
  required: false,
  options: '',
})

  useEffect(() => {
    fetchForm()
  }, [eventId])

  async function fetchForm() {
    try {
      const response = await api.get(
        `/events/${eventId}/registration-form`
      )

      setFields(response.data.registration_form?.fields || [])
    } catch (err) {
      setError(
        err.response?.data?.detail || 'Unable to load registration form.'
      )
    } finally {
      setLoading(false)
    }
  }

  function addField() {
  if (!newField.label.trim()) {
    setError('Please enter a field label.')
    return
  }

  const key = newField.label
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')

  if (fields.some((field) => field.key === key)) {
    setError('A field with this label already exists.')
    return
  }

  const options = ['dropdown', 'radio', 'checkbox'].includes(
    newField.field_type
  )
    ? newField.options.split(',').map((option) => option.trim()).filter(Boolean)
    : []

  if (
    ['dropdown', 'radio', 'checkbox'].includes(newField.field_type) &&
    options.length === 0
  ) {
    setError('Please enter at least one option.')
    return
  }

  setFields([
    ...fields,
    {
      key,
      label: newField.label.trim(),
      field_type: newField.field_type,
      required: newField.required,
      options,
    },
  ])

  setNewField({
    label: '',
    field_type: 'short_text',
    required: false,
    options: '',
  })

  setError('')
}

function removeField(key) {
  setFields(fields.filter((field) => field.key !== key))
}

async function saveForm() {
  setSaving(true)
  setError('')
  setSuccess('')

  try {
    await api.put(`/events/${eventId}/registration-form`, {
      fields: fields,
    })

    setSuccess('Registration form saved successfully!')
  } catch (err) {
    setError(
      err.response?.data?.detail || 'Unable to save registration form.'
    )
  } finally {
    setSaving(false)
  }
}

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-4xl mx-auto">
        <Link
          to={`/events/${eventId}`}
          className="text-blue-600 hover:underline"
        >
          ← Back to Event
        </Link>

        <h1 className="text-2xl font-bold mt-6">
          Registration Form Builder
        </h1>

        <p className="text-gray-600 mt-2">
          Add custom fields that participants should fill in when registering.
        </p>

        {loading ? (
          <p className="mt-6">Loading registration form...</p>
        ) : (
          <div className="bg-white rounded-xl shadow p-6 mt-6">
            <h2 className="text-lg font-semibold">
              Custom Fields
            </h2>

            
            <div className="mt-6 space-y-4">
  <div>
    <label className="block font-medium mb-1">Field Label</label>
    <input
      type="text"
      value={newField.label}
      onChange={(e) =>
        setNewField({ ...newField, label: e.target.value })
      }
      placeholder="e.g. Company Name"
      className="w-full border rounded-lg p-3"
    />
  </div>

  <div>
    <label className="block font-medium mb-1">Field Type</label>
    <select
      value={newField.field_type}
      onChange={(e) =>
        setNewField({ ...newField, field_type: e.target.value })
      }
      className="w-full border rounded-lg p-3"
    >
      <option value="short_text">Short Text</option>
      <option value="long_text">Long Text</option>
      <option value="email">Email</option>
      <option value="phone">Phone</option>
      <option value="number">Number</option>
      <option value="dropdown">Dropdown</option>
      <option value="radio">Radio</option>
      <option value="checkbox">Checkbox</option>
      <option value="date">Date</option>
    </select>
  </div>

  {['dropdown', 'radio', 'checkbox'].includes(newField.field_type) && (
    <div>
      <label className="block font-medium mb-1">
        Options (separated by commas)
      </label>
      <input
        type="text"
        value={newField.options}
        onChange={(e) =>
          setNewField({ ...newField, options: e.target.value })
        }
        placeholder="e.g. Beginner, Intermediate, Advanced"
        className="w-full border rounded-lg p-3"
      />
    </div>
  )}

  <label className="flex items-center gap-2">
    <input
      type="checkbox"
      checked={newField.required}
      onChange={(e) =>
        setNewField({ ...newField, required: e.target.checked })
      }
    />
    Required field
  </label>

  <div className="flex flex-wrap gap-3">
  <button
    type="button"
    onClick={addField}
    className="bg-blue-600 text-white px-5 py-3 rounded-lg hover:bg-blue-700"
  >
    Add Field
  </button>

  <button
    type="button"
    onClick={saveForm}
    disabled={saving}
    className="bg-green-600 text-white px-5 py-3 rounded-lg hover:bg-green-700 disabled:opacity-50"
  >
    {saving ? 'Saving...' : 'Save Registration Form'}
  </button>
</div>

</div>

            {fields.length === 0 ? (
              <p className="text-gray-600 mt-4">
                No custom fields added yet.
              </p>
            ) : (
              fields.map((field) => (
                <div key={field.key} className="border rounded-lg p-4 mt-4">
  <div className="flex justify-between items-center">
    <div>
      <p className="font-semibold">{field.label}</p>
      <p className="text-sm text-gray-500">
        Type: {field.field_type}
      </p>
      <p className="text-sm text-gray-500">
        {field.required ? 'Required' : 'Optional'}
      </p>
    </div>

    <button
      type="button"
      onClick={() => removeField(field.key)}
      className="bg-red-600 text-white px-4 py-2 rounded-lg"
    >
      Remove
    </button>
  </div>
</div>
              ))
            )}

            {error && (
              <p className="text-red-600 mt-4">{error}</p>
            )}

            {success && (
  <p className="text-green-600 mt-4">{success}</p>
)}
          </div>
        )}
      </div>
    </div>
  )
}

export default RegistrationFormBuilder