import axios from '../api/axios'
import React, { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import PasswordInput from '../Components/PasswordInput'

function ResetPassword() {
    const {token} = useParams()
    const navigate = useNavigate()

    const [loading,setLoading] = useState(false)
    const [password,setPassword] = useState('')
    const [confirmPassword,setConfirmPassword] = useState('')
    const [message,setMessage] = useState('')

    const handleSubmit = async (e) =>{
        e.preventDefault()
         if(password !== confirmPassword){
               return setMessage('Password Does not Match')
            }
        try {
            setLoading(true)
            const res = await axios.post(`/auth/reset-password/${token}`,{password})
            setMessage(res.data.message)

            setTimeout(()=>{
                navigate('/login')
            },2000)
        } catch (err) {
            setMessage(err.response?.data?.message || 'Something Went Wrong')
        }finally{
            setLoading(false)
        }
    }
  return (
    <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center px-6">

      <div className="w-full max-w-md bg-[#13131a] border border-white/10 rounded-3xl p-8">

        <h1 className="text-2xl font-bold text-white mb-6">
          Reset Password
        </h1>

        <form onSubmit={handleSubmit} className="space-y-4">

          <PasswordInput 
          value={password}
          onChange={(e)=>setPassword(e.target.value)}
          placeholder='new password'
           />

          <PasswordInput 
          value={confirmPassword}
          onChange={(e)=>setConfirmPassword(e.target.value)}
          placeholder='confirm password'
           />
         
          <button
            disabled={loading}
            className="w-full bg-orange-500 hover:bg-orange-600 py-3 rounded-xl font-semibold text-white"
          >
            {loading ? 'Updating...' : 'Update Password'}
          </button>

        </form>

        {message && (
          <p className="mt-4 text-center text-sm text-gray-300">
            {message}
          </p>
        )}

      </div>
    </div>
  )
}

export default ResetPassword
