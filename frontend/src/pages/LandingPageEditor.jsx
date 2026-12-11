
import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import api from '../services/api'

function LandingPageEditor() {
  const { eventId } = useParams()

  const [formData, setFormData] = useState({
    heading: '',
    subtitle: '',
    highlights: [],
    sections: [],
    primary_color: '#2563eb',
    background_color: '#ffffff',
    font: 'Arial',
  })

  const [newHighlight, setNewHighlight] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')


  useEffect(() => {
    fetchLandingPage()
  }, [eventId])

  async function fetchLandingPage() {
    try {
      const response = await api.get(
        `/events/${eventId}/landing-page`
      )

      if (response.data.landing_page) {
        setFormData(response.data.landing_page)
      }
    } catch (err) {
      setError(
        err.response?.data?.detail || 'Unable to load landing page.'
      )
    } finally {
      setLoading(false)
    }
  }


  function handleChange(e) {
    const { name, value } = e.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  function addHighlight() {
    if (!newHighlight.trim()) return

    setFormData((previous) => ({
      ...previous,
      highlights: [...previous.highlights, newHighlight.trim()],
    }))

    setNewHighlight('')
  }

  function removeHighlight(index) {
    setFormData((previous) => ({
      ...previous,
      highlights: previous.highlights.filter(
        (_, i) => i !== index
      ),
    }))
  }



  function handleSectionChange(index, field, value) {
    setFormData((previous) => ({
      ...previous,
      sections: previous.sections.map((section, i) =>
        i === index
          ? { ...section, [field]: value }
          : section
      ),
    }))
  }

  function addSection() {
    setFormData((previous) => ({
      ...previous,
      sections: [
        ...previous.sections,
        {
          title: 'New Section',
          content: '',
          visible: true,
        },
      ],
    }))
  }

  function removeSection(index) {
    setFormData((previous) => ({
      ...previous,
      sections: previous.sections.filter(
        (_, i) => i !== index
      ),
    }))
  }



  async function saveLandingPage() {
    setSaving(true)
    setError('')
    setMessage('')

    try {
      await api.put(
        `/events/${eventId}/landing-page`,
        formData
      )

      setMessage('Landing page saved successfully!')
    } catch (err) {
      setError(
        err.response?.data?.detail || 'Unable to save landing page.'
      )
    } finally {
      setSaving(false)
    }
  }



  function moveSection(index, direction) {
    const newSections = [...formData.sections]
    const newIndex = index + direction

    if (newIndex < 0 || newIndex >= newSections.length) {
      return
    }

    const temp = newSections[index]
    newSections[index] = newSections[newIndex]
    newSections[newIndex] = temp

    setFormData((previous) => ({
      ...previous,
      sections: newSections,
    }))
  }


  return (
    <div className="min-h-screen bg-gray-100 p-8">
      
<div className="max-w-4xl mx-auto">
  <h1 className="text-3xl font-bold">
    Landing Page Editor
  </h1>

  <p className="text-gray-600 mt-2">
    Customize your event landing page.
  </p>

  <Link
    to={`/events/${eventId}`}
    className="text-blue-600 underline mt-4 inline-block"
  >
    Back to Event
  </Link>

  {loading ? (
    <p className="mt-6">Loading landing page...</p>
  ) : (
    <>
      {error && (
        <p className="mt-4 text-red-600">{error}</p>
      )}

      {message && (
        <p className="mt-4 text-green-600">{message}</p>
      )}

      <div className="bg-white rounded-xl shadow p-6 mt-8">
        <h2 className="text-xl font-bold mb-4">
          Page Content
        </h2>

        <label className="block font-medium mb-2">
          Heading
        </label>
        <input
          name="heading"
          value={formData.heading}
          onChange={handleChange}
          className="w-full border rounded-lg p-3 mb-5"
          placeholder="Enter event heading"
        />

        <label className="block font-medium mb-2">
          Subtitle
        </label>
        <textarea
          name="subtitle"
          value={formData.subtitle}
          onChange={handleChange}
          className="w-full border rounded-lg p-3"
          rows="3"
          placeholder="Enter event subtitle"
        />
      </div>
      <div className="bg-white rounded-xl shadow p-6 mt-6">
  <h2 className="text-xl font-bold mb-4">
    Event Highlights
  </h2>

  <div className="flex gap-2">
    <input
      value={newHighlight}
      onChange={(e) => setNewHighlight(e.target.value)}
      className="flex-1 border rounded-lg p-3"
      placeholder="Enter a highlight"
    />

    <button
      onClick={addHighlight}
      className="bg-blue-600 text-white px-5 rounded-lg"
    >
      Add
    </button>
  </div>

  <div className="mt-4 space-y-2">
    {formData.highlights.map((highlight, index) => (
      <div
        key={index}
        className="flex justify-between items-center border rounded-lg p-3"
      >
        <span>{highlight}</span>

        <button
          onClick={() => removeHighlight(index)}
          className="text-red-600"
        >
          Remove
        </button>
      </div>
    ))}
  </div>
</div>
<div className="bg-white rounded-xl shadow p-6 mt-6">
  <h2 className="text-xl font-bold mb-4">
    Landing Page Sections
  </h2>

  {formData.sections.map((section, index) => (
    <div key={index} className="border rounded-lg p-4 mb-4">
      <div className="flex justify-between items-center mb-3">
        <h3 className="font-semibold">
          Section {index + 1}
        </h3>

        <div className="flex gap-2">
          <button
            onClick={() => moveSection(index, -1)}
            disabled={index === 0}
            className="border px-3 py-1 rounded disabled:opacity-40"
          >
            Up
          </button>

          <button
            onClick={() => moveSection(index, 1)}
            disabled={index === formData.sections.length - 1}
            className="border px-3 py-1 rounded disabled:opacity-40"
          >
            Down
          </button>

          <button
            onClick={() => removeSection(index)}
            className="text-red-600 px-2"
          >
            Remove
          </button>
        </div>
      </div>

      <label className="block font-medium mb-2">
        Section Title
      </label>
      <input
        value={section.title}
        onChange={(e) =>
          handleSectionChange(index, 'title', e.target.value)
        }
        className="w-full border rounded-lg p-3 mb-4"
      />

      <label className="block font-medium mb-2">
        Section Content
      </label>
      <textarea
        value={section.content}
        onChange={(e) =>
          handleSectionChange(index, 'content', e.target.value)
        }
        className="w-full border rounded-lg p-3 mb-4"
        rows="4"
      />

      <label className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={section.visible}
          onChange={(e) =>
            handleSectionChange(index, 'visible', e.target.checked)
          }
        />
        Show this section on the landing page
      </label>
    </div>
  ))}

  <button
    onClick={addSection}
    className="bg-blue-600 text-white px-5 py-2 rounded-lg"
  >
    Add Section
  </button>
</div>
<div className="bg-white rounded-xl shadow p-6 mt-6">
  <h2 className="text-xl font-bold mb-4">
    Theme Settings
  </h2>

  <div className="mb-5">
    <label className="block font-medium mb-2">
      Primary Color
    </label>
    <input
      type="color"
      name="primary_color"
      value={formData.primary_color}
      onChange={handleChange}
      className="w-20 h-12"
    />
  </div>

  <div className="mb-5">
    <label className="block font-medium mb-2">
      Background Color
    </label>
    <input
      type="color"
      name="background_color"
      value={formData.background_color}
      onChange={handleChange}
      className="w-20 h-12"
    />
  </div>

  <div>
    <label className="block font-medium mb-2">
      Font
    </label>
    <select
      name="font"
      value={formData.font}
      onChange={handleChange}
      className="w-full border rounded-lg p-3"
    >
      <option value="Arial">Arial</option>
      <option value="Georgia">Georgia</option>
      <option value="Verdana">Verdana</option>
      <option value="Tahoma">Tahoma</option>
    </select>
  </div>
</div>
<div className="mt-6 mb-10">
<button
  type="button"
  onClick={() => {
    console.log('Save button clicked')
    saveLandingPage()
  }}
  disabled={saving}
  className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-lg disabled:opacity-50"
>
  {saving ? 'Saving...' : 'Save Landing Page'}
</button>
</div>
    </>
  )}
</div>

    </div>
  )
}

export default LandingPageEditor
