import React, { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import axios from '../api/axios'
function Login() {
  const [isLogin,setIsLogin] = useState(true)
  const [error,setError] = useState('')
  const [loading,setLoading] = useState(false)
  const [form,setForm] = useState({
    name:'',
    loginId:'',
    phone:'',
    email:'',
    password:''
  })

  const {login} = useAuth()
  const navigate = useNavigate()

  const handleChange = (e) =>{
    setForm({...form,[e.target.name]:e.target.value})
    setError('')
  }

  const handleSubmit = async(e) =>{
    e.preventDefault();
    setLoading(true)
    setError('')

    try{
      if(isLogin){
        const res = await axios.post('/auth/login',{
          loginId:form.loginId,
          password:form.password
        })
        login(res.data.user,res.data.token)
        
        navigate('/')
      }else{
        const res = await axios.post('/auth/register',{
          name:form.name,
          phone:form.phone,
          email:form.email,
          password:form.password

        })
        setIsLogin(true);
        setError('Registered Successfully. Please Login')
      }
    }catch(error){
      setError(error.response?.data?.message || "something went wrong!!")
    }finally{
      setLoading(false)
    }
  }
  return (
   <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center px-4">

            {/* Background glow */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-orange-500/10 rounded-full blur-3xl pointer-events-none" />

            {/* Card */}
            <div className="relative w-full max-w-md bg-[#13131a] border border-white/10 rounded-3xl p-8 shadow-2xl">

                {/* Logo */}
                <div className="flex items-center justify-center gap-2 mb-8">
                    <div className="w-10 h-10 bg-orange-500 rounded-full flex items-center justify-center text-white font-bold text-xl">
                        F
                    </div>
                    <span className="text-white font-bold text-2xl">
                        Fline<span className="text-orange-500">Sports</span>
                    </span>
                </div>

                {/* Toggle */}
                <div className="flex bg-[#0a0a0f] rounded-full p-1 mb-8">
                    <button
                        onClick={() => { setIsLogin(true); setError('') }}
                        className={`flex-1 py-2 rounded-full text-sm font-semibold transition-all ${
                            isLogin
                            ? 'bg-orange-500 text-white'
                            : 'text-gray-400 hover:text-white'
                        }`}>
                        Login
                    </button>
                    <button
                        onClick={() => { setIsLogin(false); setError('') }}
                        className={`flex-1 py-2 rounded-full text-sm font-semibold transition-all ${
                            !isLogin
                            ? 'bg-orange-500 text-white'
                            : 'text-gray-400 hover:text-white'
                        }`}>
                        Register
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="flex flex-col gap-4">

                    {/* Name — only for register */}
                    {!isLogin && (
                        <div className="flex flex-col gap-1">
                            <label className="text-gray-400 text-sm">Full Name</label>
                            <input
                                type="text"
                                name="name"
                                placeholder="Enter your name"
                                value={form.name}
                                onChange={handleChange}
                                required
                                className="bg-[#0a0a0f] border border-white/10 text-white rounded-xl px-4 py-3 text-sm outline-none focus:border-orange-500/50 transition-all placeholder-gray-600"
                            />
                        </div>
                    )}

                   {isLogin ? (

  <div className="flex flex-col gap-1">
    <label className="text-gray-400 text-sm">
      Phone Number or Email
    </label>

    <input
      type="text"
      name="loginId"
      placeholder="Phone number or email"
      value={form.loginId}
      onChange={handleChange}
      required
      className="bg-[#0a0a0f] border border-white/10 text-white rounded-xl px-4 py-3 text-sm outline-none focus:border-orange-500/50 transition-all placeholder-gray-600"
    />
  </div>

) : (

  <>

    <div className="flex flex-col gap-1">
      <label className="text-gray-400 text-sm">
        Phone Number
      </label>

      <input
        type="tel"
        name="phone"
        placeholder="Enter your phone number"
        value={form.phone}
        onChange={handleChange}
        required
        className="bg-[#0a0a0f] border border-white/10 text-white rounded-xl px-4 py-3 text-sm outline-none focus:border-orange-500/50 transition-all placeholder-gray-600"
      />
    </div>

    <div className="flex flex-col gap-1">
      <label className="text-gray-400 text-sm">
        Email
      </label>

      <input
        type="email"
        name="email"
        placeholder="Enter your Email Address"
        value={form.email}
        onChange={handleChange}
        required
        className="bg-[#0a0a0f] border border-white/10 text-white rounded-xl px-4 py-3 text-sm outline-none focus:border-orange-500/50 transition-all placeholder-gray-600"
      />
    </div>

  </>
)}
                    {/* Password */}
                    <div className="flex flex-col gap-1">
                        <label className="text-gray-400 text-sm">Password</label>
                        <input
                            type="password"
                            name="password"
                            placeholder="Enter your password"
                            value={form.password}
                            onChange={handleChange}
                            required
                            className="bg-[#0a0a0f] border border-white/10 text-white rounded-xl px-4 py-3 text-sm outline-none focus:border-orange-500/50 transition-all placeholder-gray-600"
                        />
                    </div>

                    {/* Error / Success message */}
                    {error && (
                        <p className={`text-sm text-center ${
                            error.includes('successfully')
                            ? 'text-green-400'
                            : 'text-red-400'
                        }`}>
                            {error}
                        </p>
                    )}

                    {/* Submit Button */}
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-orange-500 hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-xl transition-all hover:scale-[1.02] active:scale-95 mt-2">
                        {loading
                            ? 'Please wait...'
                            : isLogin ? 'Login' : 'Create Account'
                        }
                    </button>
                </form>

                {/* Bottom text */}
                <p className="text-center text-gray-500 text-sm mt-6">
                    {isLogin ? "Don't have an account? " : "Already have an account? "}
                    <button
                        onClick={() => { setIsLogin(!isLogin); setError('') }}
                        className="text-orange-500 hover:underline font-semibold">
                        {isLogin ? 'Register' : 'Login'}
                    </button>
                </p>

            </div>
        </div>
  )
}

export default Login
