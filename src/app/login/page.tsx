
import LoginForm from './login-form'

export default function LoginPage() {
  return (
    <div className="relative min-h-screen flex items-center justify-center p-4 overflow-hidden bg-slate-950">
      {/* Background gradients */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] bg-indigo-600/20 rounded-full blur-[120px] pointer-events-none opacity-40 mix-blend-screen animate-pulse" />
      <div className="absolute bottom-0 right-0 w-[800px] h-[600px] bg-purple-600/10 rounded-full blur-[100px] pointer-events-none opacity-30" />
      
      {/* Card Container */}
      <div className="relative w-full max-w-[420px] z-10 flex flex-col items-center">
        <LoginForm />
        
        {/* Footer */}
        <p className="mt-8 text-center text-xs text-slate-500 max-w-sm">
          By clicking continue, you agree to our{' '}
          <a href="#" className="underline hover:text-slate-400">Terms of Service</a>{' '}
          and{' '}
          <a href="#" className="underline hover:text-slate-400">Privacy Policy</a>.
        </p>
      </div>
    </div>
  )
}
