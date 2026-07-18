"use client"

import { useState, useEffect, useRef } from "react"
import { useSession } from "next-auth/react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { User, Mail, Calendar, Key, AlertCircle, CheckCircle2, Camera } from "lucide-react"
import { useRouter } from "next/navigation"

export default function ProfilePage() {
  const { data: session, update } = useSession()
  const [profile, setProfile] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [avatarFile, setAvatarFile] = useState<File | null>(null)
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null)
  
  const [message, setMessage] = useState<{type: 'error' | 'success', text: string} | null>(null)
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    fetch('/api/user/profile')
      .then(res => res.json())
      .then(data => {
        setProfile(data)
        setUsername(data.username || "")
        if (data.avatar_url) setAvatarPreview(data.avatar_url)
        setLoading(false)
      })
      .catch(err => {
        console.error(err)
        setLoading(false)
      })
  }, [])

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      setAvatarFile(file)
      setAvatarPreview(URL.createObjectURL(file))
    }
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setMessage(null)

    const formData = new FormData()
    if (username) formData.append("username", username)
    if (password) formData.append("password", password)
    if (avatarFile) formData.append("avatar", avatarFile)

    try {
      const res = await fetch('/api/user/profile', {
        method: 'PUT',
        body: formData
      })

      if (!res.ok) throw new Error("Failed to update profile")
      
      const updatedUser = await res.json()
      setProfile(updatedUser)
      
      setMessage({ type: 'success', text: 'Profile updated successfully!' })
      setPassword("") 
      setAvatarFile(null)
      
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to update profile. Please try again.' })
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div className="p-8 flex justify-center text-ink-500">Loading profile...</div>
  if (!profile) return <div className="p-8 text-[#DC2626]">Failed to load profile.</div>

  return (
    <div className="p-8 max-w-2xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-ink-900 mb-2">Your Profile</h1>
        <p className="text-ink-500">Manage your account settings and personal information.</p>
      </div>

      {message && (
        <div className={`p-4 rounded-md flex items-center gap-3 ${message.type === 'error' ? 'bg-[#FECACA] text-[#991B1B]' : 'bg-[#DCFCE7] text-[#166534]'}`}>
          {message.type === 'error' ? <AlertCircle className="w-5 h-5" /> : <CheckCircle2 className="w-5 h-5" />}
          {message.text}
        </div>
      )}

      <Card className="p-8">
        <form onSubmit={handleSave} className="space-y-6">
          
          <div className="flex items-center gap-6 mb-8">
            <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
              <div className="w-24 h-24 rounded-full bg-accent-100 text-accent-600 flex items-center justify-center text-3xl font-bold uppercase overflow-hidden border-2 border-transparent group-hover:border-accent-500 transition-colors">
                {avatarPreview ? (
                  <img src={avatarPreview} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  profile.username?.charAt(0) || profile.email?.charAt(0)
                )}
              </div>
              <div className="absolute inset-0 bg-black/50 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <Camera className="w-6 h-6" />
              </div>
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleAvatarChange} 
                accept="image/*" 
                className="hidden" 
              />
            </div>
            
            <div>
              <h2 className="text-xl font-bold text-ink-900">{profile.username}</h2>
              <p className="text-ink-500 flex items-center gap-2 mt-1">
                <Mail className="w-4 h-4" /> {profile.email}
              </p>
              <p className="text-ink-400 text-sm flex items-center gap-2 mt-1">
                <Calendar className="w-4 h-4" /> Joined {new Date(profile.created_at).toLocaleDateString()}
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-ink-900 flex items-center gap-2">
                <User className="w-4 h-4 text-ink-500" /> Username
              </label>
              <Input 
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                className="max-w-md"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-ink-900 flex items-center gap-2">
                <Key className="w-4 h-4 text-ink-500" /> New Password
              </label>
              <Input 
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Leave blank to keep current password"
                className="max-w-md"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-ink-150">
            <Button type="submit" disabled={saving} className="bg-accent-600 hover:bg-accent-700 text-ink-0">
              {saving ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
