import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { useAuth } from '@/contexts/AuthContext'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, CheckCircle2 } from 'lucide-react'

const forgotPasswordSchema = z.object({
  email: z.string().email({ message: "Invalid email address" })
})

export default function ForgotPassword() {
  const { forgotPassword } = useAuth()
  const [errorMsg, setErrorMsg] = useState(null)
  const [success, setSuccess] = useState(false)
  const [userEmail, setUserEmail] = useState('')

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(forgotPasswordSchema)
  })

  const onSubmit = async (data) => {
    try {
      setErrorMsg(null)
      setUserEmail(data.email)
      await forgotPassword(data.email)
      setSuccess(true)
    } catch (err) {
      setErrorMsg(err.message || 'Unable to process request. Please try again.')
    }
  }

  if (success) {
    return (
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full text-center space-y-6"
      >
        <div className="flex flex-col items-center gap-3">
          <div className="h-12 w-12 rounded-full bg-[var(--success-bg)] flex items-center justify-center text-[var(--success-solid)]">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <h3 className="text-lg font-bold text-[var(--text-primary)]">Check your inbox</h3>
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed max-w-sm mx-auto">
            We have dispatched a password recovery link to <span className="font-semibold">{userEmail}</span>.
          </p>
        </div>

        {/* OTP Verification UI Structure Only (as requested) */}
        <div className="p-4 border border-[var(--border-light)] bg-[var(--bg-secondary)] rounded-premium-lg text-left space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-[var(--text-tertiary)] uppercase tracking-wider">SMS / OTP Backup Code</span>
            <span className="text-[10px] font-semibold text-brand-blue-500 bg-brand-blue-50 px-2 py-0.5 rounded-full">Structure Only</span>
          </div>
          <p className="text-[10px] text-[var(--text-secondary)]">Enter the 6-digit OTP code received on your phone:</p>
          <div className="flex justify-between gap-2">
            {[1, 2, 3, 4, 5, 6].map((num) => (
              <input
                key={num}
                type="text"
                disabled
                placeholder="-"
                className="w-10 h-10 border border-[var(--border-light)] bg-white/70 rounded-premium-md text-center font-bold text-sm text-[var(--text-tertiary)] cursor-not-allowed"
              />
            ))}
          </div>
          <Button disabled className="w-full h-8 text-[11px] font-semibold mt-1">
            Verify Code
          </Button>
        </div>

        <div className="pt-2 border-t border-[var(--border-light)]">
          <Link 
            to="/auth/login" 
            className="inline-flex items-center gap-2 text-xs font-semibold text-brand-blue-500 hover:text-brand-blue-600 transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Sign In
          </Link>
        </div>
      </motion.div>
    )
  }

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="w-full space-y-4"
    >
      <div className="mb-2">
        <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
          Provide your email address below, and we will send you a secure link to reset your account credentials.
        </p>
      </div>

      {errorMsg && (
        <div className="p-3 text-xs font-semibold text-[var(--danger-text)] bg-[var(--danger-bg)] border border-red-200 rounded-premium-md">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input
          label="Email Address"
          type="email"
          placeholder="you@ckclasses.com"
          error={errors.email?.message}
          {...register('email')}
        />

        <Button 
          type="submit" 
          variant="primary" 
          className="w-full mt-2" 
          isLoading={isSubmitting}
        >
          Send Reset Link
        </Button>
      </form>

      <div className="pt-4 border-t border-[var(--border-light)] text-center">
        <Link 
          to="/auth/login" 
          className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to login
        </Link>
      </div>
    </motion.div>
  )
}
