import { ThemeIcon } from '../../icons/Icon'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAppNavigate, viewTransitionLinkClick } from '../../hooks/useAppNavigate'
import { useAuth } from './useAuth'
import { supabase } from '../../lib/supabase'
import { useI18n } from '../../lib/i18n'
import { RouteFade } from '../../design-system/components/RouteFade'
import { AutumnLeaves } from '../../design-system/components/AutumnLeaves'

/** 登录——独立整屏页面，不套AppLayout(照HANDOFF确认过的决定：登录/注册是独立页面，
 * 不嵌在设置弹层里)。视觉照design-assets-v2/_1做。真实逻辑照旧仓库index.html的
 * cloudSigninForm提交处理：supabase.auth.signInWithPassword */
export function SignInPage() {
  const { t } = useI18n()
  const { isAnonymous } = useAuth()
  const navigate = useAppNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!email.trim() || !password) {
      setError(t('needEmailPasswordError'))
      return
    }
    setLoading(true)
    setError('')
    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
      if (signInError) throw signInError
      navigate('/account')
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="app-shell fixed inset-0 mx-auto max-w-[480px] flex flex-col justify-center px-md bg-surface paper-grid-bg overflow-y-auto overflow-x-hidden overscroll-y-contain"
      style={{ paddingTop: 'env(safe-area-inset-top)' }}
    >
      <AutumnLeaves />
      <RouteFade className="flex flex-col">
      <div className="flex flex-col items-center mb-lg">
        <div className="w-16 h-16 rounded-full border-2 border-primary flex items-center justify-center mb-3">
          <ThemeIcon className="material-symbols-outlined text-3xl text-primary" icon="menu_book" />
        </div>
        <h1 className="font-serif text-headline-lg text-primary">PigBang</h1>
      </div>

      {isAnonymous && (
        <p className="text-body-sm text-on-surface-variant mb-md text-center">{t('guestSignInWarning')}</p>
      )}

      <form onSubmit={handleSubmit} className="bg-surface-container-lowest border-[1.5px] border-dashed border-outline-variant rounded-xl p-md flex flex-col gap-md">
        <div className="flex flex-col gap-1">
          <label className="text-label-caps font-sans text-on-surface-variant tracking-widest uppercase">{t('emailLabel')}</label>
          <div className="flex items-center gap-2 border-b-2 border-outline-variant focus-within:border-primary py-1">
            <ThemeIcon className="material-symbols-outlined text-outline text-[18px]" icon="mail" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="flex-1 bg-transparent border-none outline-none text-body-lg text-on-surface focus:ring-0"
            />
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-label-caps font-sans text-on-surface-variant tracking-widest uppercase">{t('passwordLabel')}</label>
          <div className="flex items-center gap-2 border-b-2 border-outline-variant focus-within:border-primary py-1">
            <ThemeIcon className="material-symbols-outlined text-outline text-[18px]" icon="lock" />
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="········"
              className="flex-1 bg-transparent border-none outline-none text-body-lg text-on-surface focus:ring-0"
            />
            <button type="button" onClick={() => setShowPassword((v) => !v)} className="text-outline">
              <ThemeIcon className="material-symbols-outlined text-[18px]" icon={showPassword ? 'visibility_off' : 'visibility'} />
            </button>
          </div>
        </div>

        {error && <p className="text-body-md text-action-ink">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full h-[52px] bg-action text-on-action rounded-xl text-headline-md font-serif disabled:opacity-50"
        >
          {loading ? t('signInSubmitLoading') : t('signInBtn')}
        </button>
      </form>

      <p className="text-center text-body-md text-on-surface-variant mt-md">
        {t('noAccountText')}{' '}
        <Link data-button-control to="/register" onClick={(e) => viewTransitionLinkClick(e, navigate, '/register')} className="text-action-ink font-medium">
          {t('goToSignUpLink')}
        </Link>
      </p>
      </RouteFade>
    </div>
  )
}
