import axios from '../api/axios'
import React from 'react'
import { useState } from 'react'
import { data } from 'react-router-dom'

function ForgetPassword() {
    const [loading,setLoading] = useState(false)
    const [email,setEmail] = useState('')
    const [message,setMessage] = useState('')

    const handleSubmit = async (e) =>{
        e.preventDefault();
        try {
            setLoading(true)
            const res = await axios.post('/auth/forget-password',{email})
            setMessage(res.data.message)
        } catch (err) {
            setMessage(err.response?.data?.message || 'Something went wrong')
        }finally{
            setLoading(false)
        }
    }
  return (
    <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center px-6">
      <div className="w-full max-w-md bg-[#13131a] border border-white/10 rounded-3xl p-8">

        <h1 className="text-2xl font-bold text-white mb-2">
          Forgot Password
        </h1>

        <p className="text-gray-400 text-sm mb-6">
          Enter your email to receive a reset link.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">

          <input
            type="email"
            required
            value={email}
            onChange={(e)=>setEmail(e.target.value)}
            placeholder="Enter email"
            className="w-full bg-[#0a0a0f] border border-white/10 rounded-xl px-4 py-3 text-white"
          />

          <button
            disabled={loading}
            className="w-full bg-orange-500 hover:bg-orange-600 py-3 rounded-xl font-semibold text-white"
          >
            {loading ? 'Sending...' : 'Send Reset Link'}
          </button>

        </form>

        {message && (
          <p className="mt-4 text-sm text-center text-gray-300">
            {message}
          </p>
        )}

      </div>
    </div>
  )
}

export default ForgetPassword
